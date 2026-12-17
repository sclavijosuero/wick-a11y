/// <reference types="cypress" />

import axe = require('axe-core')

type AccessibilityImpact = Exclude<axe.ImpactValue, null>

interface AccessibilityOptions extends axe.RunOptions {
    generateReport?: boolean | 'false' | 'none' | 'basic' | 'detailed'
    /** Record the check in the aggregated machine-readable report `<accessibilityFolder>/accessibility-results.json`. Default false. */
    generateJsonReport?: boolean | 'true' | 'false'
    impactStyling?: Record<string, { icon: string; style?: string }>
    includedImpacts?: AccessibilityImpact[]
    onlyWarnImpacts?: AccessibilityImpact[]
    retries?: number
    interval?: number
}

type AccessibilityImpactCounts = Record<AccessibilityImpact, number> & { total: number }

/** Status of an accessibility check or test: 'failed' (violations of includedImpacts), 'warning' (only onlyWarnImpacts findings) or 'passed'. */
export type AccessibilityJsonStatus = 'passed' | 'warning' | 'failed'

export interface AccessibilityJsonViolation {
    id: string
    impact: AccessibilityImpact
    /** 'violation' when the impact is in includedImpacts (fails the test), 'warning' when it is in onlyWarnImpacts. */
    type: 'violation' | 'warning'
    description: string
    help: string
    helpUrl: string
    tags: string[]
    nodes: Array<{
        target: axe.UnlabelledFrameSelector
        html: string
        failureSummary?: string
    }>
}

export interface AccessibilityJsonCheck {
    status: AccessibilityJsonStatus
    url: string
    /** ISO 8601 timestamp of the check. */
    timestamp: string
    /** Serialized context (DOM elements are replaced by a CSS-like description). null means the whole document. */
    context: unknown
    options: {
        includedImpacts: AccessibilityImpact[]
        onlyWarnImpacts: AccessibilityImpact[]
        runOnly?: unknown
        rules?: axe.RuleObject
    }
    summary: {
        violations: AccessibilityImpactCounts
        warnings: AccessibilityImpactCounts
    }
    /** Path of the HTML report generated for this check, or null when none was generated. */
    htmlReport: string | null
    violations: AccessibilityJsonViolation[]
}

export interface AccessibilityJsonTest {
    title: string
    titlePath: string[]
    /** Attempt the results belong to (1 = first attempt). Only the last attempt is kept. */
    attempt: number
    status: AccessibilityJsonStatus
    checks: AccessibilityJsonCheck[]
}

/** Shape of `<accessibilityFolder>/accessibility-results.json`. */
export interface AccessibilityJsonReport {
    schemaVersion: 1
    generatedAt: string
    tool: { name: 'wick-a11y'; version: string; axeCoreVersion: string | null }
    summary: {
        specs: number
        tests: number
        checks: number
        checksPassed: number
        checksWithWarnings: number
        checksFailed: number
        violations: AccessibilityImpactCounts
        warnings: AccessibilityImpactCounts
    }
    specs: Array<{ spec: string; tests: AccessibilityJsonTest[] }>
}

type AccessibilityViolationCallback = (violations: axe.Result[]) => void

declare global {
    namespace Cypress {
        interface Chainable {
            /** Injects the axe-core browser bundle into the current document. */
            injectAxe(): Chainable<void>

            /** Configures axe-core for the current document. */
            configureAxe(configuration: axe.Spec): Chainable<void>

            /** Runs axe-core directly with the supplied options. */
            checkA11y(
                context?: axe.ElementContext,
                options?: axe.RunOptions & {
                    includedImpacts?: AccessibilityImpact[]
                    retries?: number
                    interval?: number
                },
                violationCallback?: AccessibilityViolationCallback,
                skipFailures?: boolean
            ): Chainable<void>
            /**
             * Cypress custom command to check the accessibility of a given context using Cypress and Axe.
             * Only considers DOM elements that are visible on the screen.
             * For details on parameters and options, refer to the Axe-core® documentation.
             *
             * @param {string | Element | NodeList | Object} [context] - (optional) Defines the scope of the analysis.
             *   Can be a CSS Selector, DOM Element, NodeList, or Object, where object properties include:
             *   - {Object} exclude: Elements to exclude from testing. E.g., { exclude: ['button'] }.
             *   - {Object} include: Elements to include in testing.
             *   - {Object} fromFrames: Specifies frames to be tested.
             *   - {Object} fromShadowDom: Specifies shadow DOM elements to be tested.
             * @param {Object} [options] - (optional) Configuration options for the accessibility check.
             *   - {boolean} generateReport: Whether to generate a report for violations. Default is true.
             *   - {boolean} generateJsonReport: Whether to record the check in the aggregated JSON report (accessibility-results.json). Default is false.
             *   - {Object} impactStyling: Custom styling for impacts ('critical', 'serious', 'moderate', 'minor').
             *   - {string[]} includedImpacts: Impact levels to include. Default ['critical', 'serious'].
             *   - {string[]} onlyWarnImpacts: Impact levels to warn about. Default [].
             *   - {integer} retries: Number of times to retry the check if issues are found. Default is 0.
             *   - {integer} interval: Time in milliseconds between retries. Default 1000ms.
             *   - {string[]} runOnly: Rules to run, e.g., ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag21aaa', 'wcag22a', 'wcag22aa', 'wcag22aaa', 'best-practice'].
             *   - {Object} rules: Enable or disable specific rules. E.g., { 'color-contrast': { enabled: false } }.
             *   - {string} reporter: Reporter version to use. E.g., 'v2'.
             *   - {string[]} resultTypes: Result types to process, like ['violations', 'inapplicable'].
             *   - Other options like selectors, ancestry, xpath, etc., to customize rule execution (See https://www.deque.com/axe/core-documentation/api-documentation/).
             * @returns {void}
             *
             * @example
             * // Without context and options
             * cy.checkAccessibility();
             *
             * // With context as a CSS Selector
             * cy.checkAccessibility('main');
             *
             * // With context as a DOM Element
             * cy.document().then(doc => {
             *   cy.checkAccessibility(doc.getElementById('root'));
             * });
             *
             * // With options to customize execution
             * cy.checkAccessibility(null, { includedImpacts: ['critical'], runOnly: ['wcag2aa'] });
             */
            checkAccessibility(
                context?: axe.ElementContext,
                options?: AccessibilityOptions
            ): Chainable<void>;
        }
    }
}
export { };
