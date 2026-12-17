/// <reference types="cypress" />

import { defaultAccessibilityFolder } from '../cypress/support/utils'


//*******************************************************************************
// CONSTANTS
//*******************************************************************************

/**
 * File name of the aggregated machine-readable report written in the accessibility folder.
 * @type {string}
 */
export const jsonReportFileName = 'accessibility-results.json'

const impactPriority = ['critical', 'serious', 'moderate', 'minor']


//*******************************************************************************
// STATE
//*******************************************************************************

// Index of the accessibility check within the current test attempt.
// The node task uses index 0 to discard the results of a previous attempt (retries) or a previous run (open mode) of the same test.
let checkIndex = 0

Cypress.on('test:before:run', () => {
    checkIndex = 0
})


//*******************************************************************************
// PUBLIC FUNCTIONS
//*******************************************************************************

/**
 * Normalizes the generateJsonReport option value.
 *
 * @param {*} value - The raw option value.
 * @returns {boolean|undefined} true/false when the value is recognized, undefined otherwise.
 */
export const resolveGenerateJsonReport = (value) => {
    if (value === true || value === 'true') return true
    if (value === false || value === 'false') return false
    return undefined
}

/**
 * Builds the serializable result of a single accessibility check.
 * Pure function (no Cypress commands) so it can be unit tested.
 *
 * @param {Object} params
 * @param {Array} params.violations - Violations detected (already filtered by includedImpacts + onlyWarnImpacts).
 * @param {*} params.accessibilityContext - The context passed to checkAccessibility().
 * @param {Object} params.accessibilityOptions - The normalized options passed to checkAccessibility().
 * @param {string} params.url - URL of the page analyzed.
 * @param {string|null} params.htmlReport - Path of the HTML report generated for this check, if any.
 * @param {string} params.timestamp - ISO timestamp of the check.
 * @returns {Object} The check result.
 */
export const buildJsonCheckResult = ({ violations, accessibilityContext, accessibilityOptions, url, htmlReport = null, timestamp }) => {
    const includedImpacts = accessibilityOptions.includedImpacts || []
    const onlyWarnImpacts = accessibilityOptions.onlyWarnImpacts || []

    const summary = { violations: emptyImpactCounts(), warnings: emptyImpactCounts() }

    const jsonViolations = violations.map((violation) => {
        const type = includedImpacts.includes(violation.impact) ? 'violation' : 'warning'
        const counts = type === 'violation' ? summary.violations : summary.warnings
        if (violation.impact in counts) counts[violation.impact]++
        counts.total++

        return {
            id: violation.id,
            impact: violation.impact,
            type,
            description: violation.description,
            help: violation.help,
            helpUrl: violation.helpUrl,
            tags: violation.tags || [],
            nodes: (violation.nodes || []).map((node) => ({
                target: node.target,
                html: node.html,
                failureSummary: node.failureSummary
            }))
        }
    })

    const status = summary.violations.total > 0 ? 'failed' : summary.warnings.total > 0 ? 'warning' : 'passed'

    return {
        status,
        url,
        timestamp,
        context: serializeContext(accessibilityContext),
        options: {
            includedImpacts,
            onlyWarnImpacts,
            runOnly: accessibilityOptions.runOnly,
            ...(accessibilityOptions.rules ? { rules: accessibilityOptions.rules } : {})
        },
        summary,
        htmlReport,
        violations: jsonViolations
    }
}

/**
 * Records the result of the current accessibility check in the aggregated JSON report (if enabled for the check).
 * Must be enqueued before the assertion that fails the test, so failing checks are also recorded.
 *
 * @param {Object} params
 * @param {Array} params.violations - Violations detected.
 * @param {*} params.accessibilityContext - The context passed to checkAccessibility().
 * @param {Object} params.accessibilityOptions - The normalized options passed to checkAccessibility().
 * @param {Function} [params.getHtmlReport] - Returns the path of the HTML report generated for this check (evaluated lazily).
 */
export const recordJsonReport = ({ violations, accessibilityContext, accessibilityOptions, getHtmlReport = () => null }) => {
    if (!accessibilityOptions || accessibilityOptions.generateJsonReport !== true) return

    const index = checkIndex++
    const timestamp = new Date().toISOString()

    cy.url({ log: false }).then((url) => {
        const accessibilityFolder = Cypress.config('accessibilityFolder') || defaultAccessibilityFolder
        const check = buildJsonCheckResult({
            violations,
            accessibilityContext,
            accessibilityOptions,
            url,
            htmlReport: getHtmlReport(),
            timestamp
        })

        cy.task('saveJsonCheckResult', {
            filePath: `${accessibilityFolder}/${jsonReportFileName}`,
            spec: Cypress.spec.relative,
            titlePath: Cypress.currentTest.titlePath,
            attempt: Cypress.currentRetry + 1,
            checkIndex: index,
            check
        }, { log: false })
    })
}


//*******************************************************************************
// PRIVATE FUNCTIONS
//*******************************************************************************

const emptyImpactCounts = () => {
    const counts = {}
    impactPriority.forEach((impact) => { counts[impact] = 0 })
    counts.total = 0
    return counts
}

/**
 * Converts the checkAccessibility() context into a JSON-serializable value.
 * DOM elements and node lists are replaced by a short CSS-like description.
 *
 * @param {*} context - The context passed to checkAccessibility().
 * @returns {*} A JSON-serializable value (null means the whole document).
 */
export const serializeContext = (context) => {
    if (context === undefined || context === null) return null
    if (typeof context === 'string' || typeof context === 'number' || typeof context === 'boolean') return context

    if (isElement(context)) return describeElement(context)
    if (isNodeList(context) || Array.isArray(context)) return Array.from(context).map(serializeContext)

    if (typeof context === 'object') {
        return Object.fromEntries(Object.entries(context).map(([key, value]) => [key, serializeContext(value)]))
    }

    return String(context)
}

const isElement = (value) => value && typeof value === 'object' && value.nodeType === 1 && typeof value.tagName === 'string'

const isNodeList = (value) => value && typeof value === 'object' && typeof value.length === 'number'
    && typeof value.item === 'function' && !Array.isArray(value)

const describeElement = (element) => {
    let description = element.tagName.toLowerCase()
    if (element.id) description += `#${element.id}`
    if (typeof element.className === 'string' && element.className.trim()) {
        description += element.className.trim().split(/\s+/).map((className) => `.${className}`).join('')
    }
    return description
}
