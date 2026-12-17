const fs = require('node:fs/promises');
const path = require('path');

const JSON_REPORT_SCHEMA_VERSION = 1
const IMPACTS = ['critical', 'serious', 'moderate', 'minor']

const readPackageVersion = (packageName) => {
    try {
        return require(`${packageName}/package.json`).version
    } catch {
        return null
    }
}

const emptyImpactCounts = () => Object.fromEntries([...IMPACTS, 'total'].map((key) => [key, 0]))

const addImpactCounts = (target, source = {}) => {
    Object.keys(target).forEach((key) => { target[key] += source[key] || 0 })
}

/**
 * Builds the aggregated JSON report (summary + details) from the in-memory results of a report file.
 *
 * @param {Map<string, Map<string, Object>>} specs - Map of spec -> (map of test key -> test results).
 * @returns {Object} The JSON report.
 */
const buildJsonReport = (specs) => {
    const summary = {
        specs: 0,
        tests: 0,
        checks: 0,
        checksPassed: 0,
        checksWithWarnings: 0,
        checksFailed: 0,
        violations: emptyImpactCounts(),
        warnings: emptyImpactCounts()
    }

    const specsArray = [...specs.entries()].map(([spec, tests]) => {
        const testsArray = [...tests.values()]
        summary.specs++
        summary.tests += testsArray.length

        testsArray.forEach((test) => {
            test.status = test.checks.some((check) => check.status === 'failed') ? 'failed'
                : test.checks.some((check) => check.status === 'warning') ? 'warning' : 'passed'

            test.checks.forEach((check) => {
                summary.checks++
                if (check.status === 'failed') summary.checksFailed++
                else if (check.status === 'warning') summary.checksWithWarnings++
                else summary.checksPassed++
                addImpactCounts(summary.violations, check.summary && check.summary.violations)
                addImpactCounts(summary.warnings, check.summary && check.summary.warnings)
            })
        })

        return { spec, tests: testsArray }
    })

    return {
        schemaVersion: JSON_REPORT_SCHEMA_VERSION,
        generatedAt: new Date().toISOString(),
        tool: {
            name: 'wick-a11y',
            version: require('../package.json').version,
            axeCoreVersion: readPackageVersion('axe-core')
        },
        summary,
        specs: specsArray
    }
}

/**
 * Writes a file atomically (write to a temporary file and rename it), so readers never see a partially written report.
 */
const writeFileAtomic = async (filePath, content) => {
    await fs.mkdir(path.dirname(filePath), { recursive: true })
    const tempFilePath = `${filePath}.${process.pid}.tmp`
    await fs.writeFile(tempFilePath, content)
    await fs.rename(tempFilePath, filePath)
}


//*******************************************************************************
// CYPRESS TASKS
//*******************************************************************************

const addAccessibilityTasks = (on) => {
    const newSpecResults = () => {
        return {
            specName: '',
            specSummary: {
                tests: 0,
                passed:0,
                failedAccessibility: 0,
                failed: 0,
                pending: 0,
                skipped: 0
            },
            specSummaryVoice: ``,
            testsResults: {}
        }
    }

    let specResults = newSpecResults() 

    // Results of the JSON report: Map of absolute file path -> Map of spec -> Map of test key -> test results.
    // Kept in memory for the whole Cypress run (the node process lives across specs), and rewritten after every check.
    const jsonReports = new Map()
    
    on('task', {
        /**
         * Clears the spec results.
         * @returns {null}
         */
        emptySpecResults() {
            specResults = newSpecResults()
            return null
        },

        /**
         * Retrieves the spec results.
         * @returns {Object} The spec results object.
         */
        getSpecResults() {
            return specResults || {}
        },

        /**
         * Saves the test results in spec results.
         *
         * @param {Object} testResults - The test results object.
         * @returns {null} - Returns null.
         */
        saveTestResults(testResults) {
            const testState = testResults.testState === 'failed' && testResults.violations ?
                'failedAccessibility' : `${testResults.testState}`

            specResults.testsResults[testResults.testTitle] = testResults
            specResults.specSummary.tests++
            specResults.specSummary[testState]++

            return null
        },

        /**
         * Logs the violations summary.
         *
         * @param {string} message - The message to be logged.
         * @returns {null} - Always returns null to signal that the given event has been handled.
         */
        logViolationsSummary(message) {
            console.log(message)
            return null
        },

        /**
         * Logs the violations table.
         *
         * @param {any} message - The message to be logged.
         * @returns {null} - Always returns null to signal that the given event has been handled.
         */
        logViolationsTable(message) {
            console.table(message)
            return null
        },

        /**
         * Generates an accessibility violations report.
         *
         * @param {Object} options - The options for generating the report.
         * @param {string} options.folderPath - The folder path where the report will be saved.
         * @param {string} options.fileName - The name of the report file.
         * @param {string} options.fileBody - The content of the report file.
         * @returns {Promise<string>} A promise that resolves with a success or failure message.
         */
        generateViolationsReport({ folderPath, fileName, fileBody }) {
            const filePath = path.resolve(folderPath, fileName)

            console.log('filePath2: ' + filePath)

            return fs.writeFile(filePath, fileBody).then(() => {
                const msg = `SUCCESSFULLY GENERATED ACCESSIBILITY REPORT AT: ${filePath}`
                console.log(msg);

                return `✔️✔️✔️✔️ **${msg}**` // Inform the user that the report was generated
            }).catch((err) => {
                const msg = `FAILED TO GENERATE ACCESSIBILITY REPORT AT: ${filePath}`
                console.error(err);

                return `❌❌❌❌ **${msg}**` // Inform the user that the report was not generated but do not fail the test
            })
        },

        /**
         * Saves the result of one accessibility check and rewrites the aggregated JSON report.
         *
         * @param {Object} options
         * @param {string} options.filePath - Path of the JSON report file.
         * @param {string} options.spec - Relative path of the spec.
         * @param {string[]} options.titlePath - Title path of the test (suites + test title).
         * @param {number} options.attempt - Test attempt number (1 = first attempt).
         * @param {number} options.checkIndex - Index of the check within the test attempt (0 resets previous results of the test).
         * @param {Object} options.check - The check result.
         * @returns {Promise<null>}
         */
        async saveJsonCheckResult({ filePath, spec, titlePath, attempt, checkIndex, check }) {
            const resolvedPath = path.resolve(filePath)

            if (!jsonReports.has(resolvedPath)) jsonReports.set(resolvedPath, new Map())
            const specs = jsonReports.get(resolvedPath)

            if (!specs.has(spec)) specs.set(spec, new Map())
            const tests = specs.get(spec)

            const testKey = JSON.stringify(titlePath)
            // The first check of a test attempt replaces any previous results of the same test (retries, or re-runs in open mode)
            if (checkIndex === 0 || !tests.has(testKey)) {
                tests.set(testKey, { title: titlePath[titlePath.length - 1], titlePath, attempt, status: 'passed', checks: [] })
            }
            tests.get(testKey).checks.push(check)

            try {
                await writeFileAtomic(resolvedPath, JSON.stringify(buildJsonReport(specs), null, 2))
            } catch (err) {
                // Do not fail the test because the report could not be written
                console.error(`FAILED TO GENERATE ACCESSIBILITY JSON REPORT AT: ${resolvedPath}`, err)
            }
            return null
        },

        /**
         * Creates a folder if it does not already exist.
         *
         * @param {string} folderPath - The path of the folder to create.
         * @returns {Promise<null>} Resolves with null after the folder has been created.
         */
        async createFolderIfNotExist(folderPath) {
            await fs.mkdir(folderPath, { recursive: true })
            return null
        },

        /**
         * Moves a screenshot file from the originFilePath to the targetFilePath.
         *
         * @param {Object} options - The options for moving the screenshot file.
         * @param {string} options.originFilePath - The path of the original screenshot file.
         * @param {string} options.targetFilePath - The path where the screenshot file should be moved to.
         * @returns {Promise<string>} A promise that resolves with a success message if the file is moved successfully, or rejects with an error if there was an issue moving the file.
         */
        moveScreenshotToFolder({ originFilePath, targetFilePath }) {
            // Get the directory from the full target file path
            const targetDir = path.dirname(targetFilePath);

            // First, ensure the target directory exists. Then, copy the file.
            return fs.mkdir(targetDir, { recursive: true }).then(() => {
                return fs.copyFile(originFilePath, targetFilePath)
            }).then(() => {
                // This is the success case after the copy completes
                const successMessage = `SUCCESSFULLY MOVED SCREENSHOT TO: ${targetFilePath}`;
                // console.log(successMessage); // Optional: uncomment for debugging
                return successMessage;
            }).catch((err) => {
                // This single .catch handles errors from both ensureDir and copy
                console.error(`Error moving screenshot to '${targetFilePath}'`,err);
                // Re-throw the error to ensure the promise is rejected, failing the task
                throw err;
            })
        }
    })

    
}

module.exports = addAccessibilityTasks
