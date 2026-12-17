const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const addAccessibilityTasks = require('../src/accessibility-tasks')

const registerTasks = () => {
    let tasks
    addAccessibilityTasks((event, registeredTasks) => {
        assert.equal(event, 'task')
        tasks = registeredTasks
    })

    return tasks
}

const createTempDirectory = async (t) => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'wick-a11y-tasks-'))
    t.after(() => fs.rm(directory, { recursive: true, force: true }))
    return directory
}

test('createFolderIfNotExist creates nested folders and resolves with null', async (t) => {
    const directory = await createTempDirectory(t)
    const folderPath = path.join(directory, 'nested', 'reports')
    const tasks = registerTasks()

    assert.equal(await tasks.createFolderIfNotExist(folderPath), null)
    assert.equal((await fs.stat(folderPath)).isDirectory(), true)
})

test('createFolderIfNotExist succeeds when the folder already exists', async (t) => {
    const directory = await createTempDirectory(t)
    const tasks = registerTasks()

    assert.equal(await tasks.createFolderIfNotExist(directory), null)
    assert.equal((await fs.stat(directory)).isDirectory(), true)
})

test('createFolderIfNotExist rejects when the path cannot be a directory', async (t) => {
    const directory = await createTempDirectory(t)
    const filePath = path.join(directory, 'file')
    await fs.writeFile(filePath, '')
    const tasks = registerTasks()

    await assert.rejects(tasks.createFolderIfNotExist(path.join(filePath, 'nested')))
})

test('generateViolationsReport writes the report file', async (t) => {
    const directory = await createTempDirectory(t)
    const tasks = registerTasks()
    const options = {
        folderPath: directory,
        fileName: 'report.html',
        fileBody: '<!DOCTYPE html><title>Accessibility report</title>'
    }

    const result = await tasks.generateViolationsReport(options)

    assert.match(result, /SUCCESSFULLY GENERATED ACCESSIBILITY REPORT/)
    assert.equal(await fs.readFile(path.join(directory, options.fileName), 'utf8'), options.fileBody)
})

test('generateViolationsReport returns a failure message when writing fails', async (t) => {
    const directory = await createTempDirectory(t)
    const tasks = registerTasks()

    const result = await tasks.generateViolationsReport({
        folderPath: path.join(directory, 'missing-folder'),
        fileName: 'report.html',
        fileBody: 'report'
    })

    assert.match(result, /FAILED TO GENERATE ACCESSIBILITY REPORT/)
})

test('moveScreenshotToFolder copies the screenshot and preserves the source', async (t) => {
    const directory = await createTempDirectory(t)
    const sourcePath = path.join(directory, 'source.png')
    const targetPath = path.join(directory, 'nested', 'screenshot.png')
    const screenshot = Buffer.from('screenshot data')
    await fs.writeFile(sourcePath, screenshot)
    const tasks = registerTasks()

    const result = await tasks.moveScreenshotToFolder({
        originFilePath: sourcePath,
        targetFilePath: targetPath
    })

    assert.match(result, /SUCCESSFULLY MOVED SCREENSHOT TO/)
    assert.deepEqual(await fs.readFile(targetPath), screenshot)
    assert.deepEqual(await fs.readFile(sourcePath), screenshot)
})

test('moveScreenshotToFolder overwrites an existing target', async (t) => {
    const directory = await createTempDirectory(t)
    const sourcePath = path.join(directory, 'source.png')
    const targetPath = path.join(directory, 'screenshot.png')
    await fs.writeFile(sourcePath, 'new screenshot')
    await fs.writeFile(targetPath, 'old screenshot')
    const tasks = registerTasks()

    await tasks.moveScreenshotToFolder({ originFilePath: sourcePath, targetFilePath: targetPath })

    assert.equal(await fs.readFile(targetPath, 'utf8'), 'new screenshot')
})

test('moveScreenshotToFolder rejects when the source is missing', async (t) => {
    const directory = await createTempDirectory(t)
    const tasks = registerTasks()

    await assert.rejects(tasks.moveScreenshotToFolder({
        originFilePath: path.join(directory, 'missing.png'),
        targetFilePath: path.join(directory, 'screenshot.png')
    }))
})
const buildCheck = (status, violations = {}, warnings = {}) => {
    const counts = (source) => {
        const result = { critical: 0, serious: 0, moderate: 0, minor: 0, ...source }
        result.total = result.critical + result.serious + result.moderate + result.minor
        return result
    }
    return { status, url: 'http://localhost', summary: { violations: counts(violations), warnings: counts(warnings) }, violations: [] }
}

const readJson = async (filePath) => JSON.parse(await fs.readFile(filePath, 'utf8'))

test('saveJsonCheckResult writes an aggregated report with summary totals', async (t) => {
    const directory = await createTempDirectory(t)
    const filePath = path.join(directory, 'nested', 'accessibility-results.json')
    const tasks = registerTasks()

    await tasks.saveJsonCheckResult({ filePath, spec: 'a.cy.js', titlePath: ['Suite', 'passes'], attempt: 1, checkIndex: 0, check: buildCheck('passed') })
    await tasks.saveJsonCheckResult({ filePath, spec: 'a.cy.js', titlePath: ['Suite', 'fails'], attempt: 1, checkIndex: 0, check: buildCheck('failed', { critical: 2 }) })
    await tasks.saveJsonCheckResult({ filePath, spec: 'a.cy.js', titlePath: ['Suite', 'fails'], attempt: 1, checkIndex: 1, check: buildCheck('warning', {}, { minor: 1 }) })
    assert.equal(await tasks.saveJsonCheckResult({ filePath, spec: 'b.cy.js', titlePath: ['warns'], attempt: 1, checkIndex: 0, check: buildCheck('warning', {}, { moderate: 3 }) }), null)

    const report = await readJson(filePath)

    assert.equal(report.schemaVersion, 1)
    assert.equal(report.tool.name, 'wick-a11y')
    assert.equal(report.tool.version, require('../package.json').version)
    assert.deepEqual(report.summary, {
        specs: 2,
        tests: 3,
        checks: 4,
        checksPassed: 1,
        checksWithWarnings: 2,
        checksFailed: 1,
        violations: { critical: 2, serious: 0, moderate: 0, minor: 0, total: 2 },
        warnings: { critical: 0, serious: 0, moderate: 3, minor: 1, total: 4 }
    })
    assert.deepEqual(report.specs.map(({ spec }) => spec), ['a.cy.js', 'b.cy.js'])
    assert.deepEqual(report.specs[0].tests.map(({ title, status, checks }) => [title, status, checks.length]), [['passes', 'passed', 1], ['fails', 'failed', 2]])
    assert.equal(report.specs[1].tests[0].status, 'warning')
    assert.deepEqual(await fs.readdir(path.dirname(filePath)), ['accessibility-results.json'], 'no temporary files left behind')
})

test('saveJsonCheckResult replaces the results of a previous attempt of the same test', async (t) => {
    const directory = await createTempDirectory(t)
    const filePath = path.join(directory, 'accessibility-results.json')
    const tasks = registerTasks()
    const titlePath = ['Suite', 'flaky']

    await tasks.saveJsonCheckResult({ filePath, spec: 'a.cy.js', titlePath, attempt: 1, checkIndex: 0, check: buildCheck('failed', { serious: 1 }) })
    await tasks.saveJsonCheckResult({ filePath, spec: 'a.cy.js', titlePath, attempt: 1, checkIndex: 1, check: buildCheck('failed', { serious: 1 }) })
    await tasks.saveJsonCheckResult({ filePath, spec: 'a.cy.js', titlePath, attempt: 2, checkIndex: 0, check: buildCheck('passed') })

    const report = await readJson(filePath)
    const [test] = report.specs[0].tests

    assert.equal(report.summary.tests, 1)
    assert.equal(report.summary.checks, 1)
    assert.equal(test.attempt, 2)
    assert.equal(test.status, 'passed')
})

test('saveJsonCheckResult keeps separate reports per file path and starts fresh in a new process', async (t) => {
    const directory = await createTempDirectory(t)
    const firstPath = path.join(directory, 'first', 'accessibility-results.json')
    const secondPath = path.join(directory, 'second', 'accessibility-results.json')
    await fs.mkdir(path.dirname(firstPath), { recursive: true })
    await fs.writeFile(firstPath, JSON.stringify({ stale: true }))
    const tasks = registerTasks()

    await tasks.saveJsonCheckResult({ filePath: firstPath, spec: 'a.cy.js', titlePath: ['one'], attempt: 1, checkIndex: 0, check: buildCheck('passed') })
    await tasks.saveJsonCheckResult({ filePath: secondPath, spec: 'b.cy.js', titlePath: ['two'], attempt: 1, checkIndex: 0, check: buildCheck('passed') })

    const first = await readJson(firstPath)
    const second = await readJson(secondPath)
    assert.equal(first.stale, undefined, 'report from a previous run is overwritten')
    assert.deepEqual(first.specs.map(({ spec }) => spec), ['a.cy.js'])
    assert.deepEqual(second.specs.map(({ spec }) => spec), ['b.cy.js'])
})

test('saveJsonCheckResult does not reject when the report cannot be written', async (t) => {
    const directory = await createTempDirectory(t)
    const blockingFile = path.join(directory, 'file')
    await fs.writeFile(blockingFile, '')
    const tasks = registerTasks()
    t.mock.method(console, 'error', () => {})

    const result = await tasks.saveJsonCheckResult({ filePath: path.join(blockingFile, 'accessibility-results.json'), spec: 'a.cy.js', titlePath: ['x'], attempt: 1, checkIndex: 0, check: buildCheck('passed') })

    assert.equal(result, null)
})
