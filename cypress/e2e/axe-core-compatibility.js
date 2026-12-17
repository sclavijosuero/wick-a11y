/// <reference types="cypress" />

import "../../src/accessibility-commands.js";
import { describeRunOnly } from "../support/utils";

const setAccessibilityTestPage = () => {
    cy.document().then((doc) => {
        doc.documentElement.lang = 'en'
        doc.head.innerHTML = '<title>axe-core compatibility</title>'
        doc.body.innerHTML = `
            <main id="included-scope">
                <img id="included-image" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" />
            </main>
            <aside>
                <img id="excluded-image" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" />
            </aside>
        `
    })
}

describe('axe-core and Cypress compatibility', () => {
    // Folder where this spec generates its accessibility reports (keeps them apart from the reports of the other specs)
    const reportFolder = 'cypress/accessibility/axe-core-compatibility'

    before(() => {
        Cypress.config('accessibilityFolder', reportFolder)
    })

    it('injects the installed axe-core version', () => {
        setAccessibilityTestPage()

        cy.injectAxe()
        // Equivalent to the ^4.14.1 range: same major (4) and version >= 4.14.1
        cy.window().its('axe.version').should((version) => {
            const [major, minor, patch] = version.split('.').map(Number)
            expect(major, 'axe-core major version').to.equal(4)
            expect([minor, patch], `axe-core ${version} >= 4.14.1`).to.satisfy(([mi, pa]) => mi > 14 || (mi === 14 && pa >= 1))
        })
    })

    it('filters by rule and context', () => {
        setAccessibilityTestPage()

        cy.injectAxe()
        cy.checkA11y(
            '#included-scope',
            { runOnly: { type: 'rule', values: ['image-alt'] }, includedImpacts: ['critical'] },
            (violations) => {
                expect(violations.map(({ id }) => id)).to.deep.equal(['image-alt'])
                expect(violations[0].nodes).to.have.length(1)
                expect(violations[0].nodes[0].target.join(' ')).to.include('#included-image')
                expect(violations[0].nodes[0].target.join(' ')).not.to.include('#excluded-image')
            },
            true
        )
    })

    it('reports configured impact levels as warnings without failing', () => {
        setAccessibilityTestPage()

        cy.checkAccessibility(null, {
            generateReport: false,
            includedImpacts: [],
            onlyWarnImpacts: ['critical'],
            runOnly: { type: 'rule', values: ['image-alt'] }
        })

        cy.get('#included-image').should('exist')
    })

    it('fails when an included impact is detected', () => {
        setAccessibilityTestPage()

        let failureCaptured = false
        cy.on('fail', (error) => {
            expect(error.message).to.include('1 accessibility violation was detected')
            failureCaptured = true
            return false
        })

        cy.checkAccessibility(null, {
            generateReport: false,
            includedImpacts: ['critical'],
            runOnly: { type: 'rule', values: ['image-alt'] }
        })

        cy.then(() => expect(failureCaptured).to.be.true)
    })

    it('generates a basic HTML report', () => {
        const reportTitle = 'generates a basic HTML report'
        const generatedAfter = Date.now()

        setAccessibilityTestPage()
        cy.checkAccessibility(null, {
            generateReport: 'basic',
            includedImpacts: [],
            onlyWarnImpacts: ['critical', 'serious', 'moderate', 'minor'],
            runOnly: ['wcag2a']
        })

        cy.task('readLatestAccessibilityReport', { folderPath: reportFolder, generatedAfter })
            .should('include', '<!DOCTYPE html>')
            .and('include', reportTitle)
    })

    // axe-core accepts runOnly as a tag string, an array of tags, or an object with type and values
    describe('runOnly forms in HTML reports', () => {
        it('describes every runOnly form accepted by axe-core', () => {
            expect(describeRunOnly(['wcag2a', 'wcag2aa'])).to.deep.equal({ isRules: false, label: 'Tags', value: 'wcag2a, wcag2aa' })
            expect(describeRunOnly('wcag2a')).to.deep.equal({ isRules: false, label: 'Tags', value: 'wcag2a' })
            expect(describeRunOnly({ type: 'tag', values: ['wcag2a'] })).to.deep.equal({ isRules: false, label: 'Tags', value: 'wcag2a' })
            expect(describeRunOnly({ type: 'tags', values: 'wcag2a' })).to.deep.equal({ isRules: false, label: 'Tags', value: 'wcag2a' })
            expect(describeRunOnly({ type: 'rule', values: ['image-alt', 'label'] })).to.deep.equal({ isRules: true, label: 'Run Only Rules', value: 'image-alt, label' })
            expect(describeRunOnly({ type: 'rules', values: 'image-alt' })).to.deep.equal({ isRules: true, label: 'Run Only Rules', value: 'image-alt' })
            expect(describeRunOnly(undefined)).to.deep.equal({ isRules: false, label: 'Tags', value: '(All rules)' })
        })

        const cases = [
            { generateReport: 'basic', runOnly: { type: 'rule', values: ['image-alt'] }, label: 'Run Only Rules', value: 'image-alt' },
            { generateReport: 'detailed', runOnly: { type: 'rule', values: ['image-alt'] }, label: 'Run Only Rules', value: 'image-alt' },
            { generateReport: 'basic', runOnly: { type: 'tag', values: ['wcag2a'] }, label: 'Tags', value: 'wcag2a' },
            { generateReport: 'detailed', runOnly: 'wcag2a', label: 'Tags', value: 'wcag2a' }
        ]
        cases.forEach(({ generateReport, runOnly, label, value }) => {
            it(`generates a ${generateReport} HTML report with runOnly ${JSON.stringify(runOnly)}`, () => {
                const generatedAfter = Date.now()

                setAccessibilityTestPage()
                cy.checkAccessibility(null, {
                    generateReport,
                    includedImpacts: [],
                    onlyWarnImpacts: ['critical'],
                    runOnly
                })

                cy.task('readLatestAccessibilityReport', { folderPath: reportFolder, generatedAfter }).then((html) => {
                    expect(html).to.include('<!DOCTYPE html>')
                    expect(html).to.match(new RegExp(`<dt[^>]*>${label}</dt>`))
                    expect(html).to.match(new RegExp(`<dd[^>]*>${value}</dd>`))
                })
            })
        })
    })

    // Cypress.log is replaced in the tests below to capture the logged entries, so always restore it after each test
    let originalCypressLog
    afterEach(() => {
        if (originalCypressLog) Cypress.log = originalCypressLog
    })

    // With no violations no report is generated (whatever the generateReport value is), only the summary totals are logged
    const reportSettings = ['basic', 'detailed', true, false]
    reportSettings.forEach((generateReport) => {
        it(`logs only the summary totals and generates no report when no violations are found (generateReport: ${generateReport})`, () => {
            const generatedAfter = Date.now()

            setAccessibilityTestPage()
            // Fix the page so it has no violations
            cy.document().then((doc) => {
                doc.querySelectorAll('img').forEach((img) => img.setAttribute('alt', 'Decorative pixel'))
            })

            // Capture the Cypress.log calls (cy.spy(Cypress, 'log') would recurse, as Cypress logs its own commands with it)
            const loggedEntries = []
            originalCypressLog = Cypress.log
            Cypress.log = (options) => {
                if (options) loggedEntries.push(options)
                return originalCypressLog.call(Cypress, options)
            }

            cy.checkAccessibility(null, {
                generateReport,
                includedImpacts: ['critical'],
                runOnly: { type: 'rule', values: ['image-alt'] }
            })

            // Summary total logged with zero violations, and no violation details logged
            cy.then(() => {
                expect(loggedEntries.some(({ name, message }) => name?.includes('CRITICAL VIOLATIONS') && message === '0'), 'zero critical violations total logged').to.be.true
                expect(loggedEntries.some(({ name }) => name?.includes('Fixme')), 'no violation details logged').to.be.false
            })

            cy.task('countAccessibilityReports', { folderPath: reportFolder, generatedAfter }).should('equal', 0)
        })
    })
})