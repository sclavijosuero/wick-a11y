/// <reference types="cypress" />

import "../../src/accessibility-commands.js";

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
    it('injects the installed axe-core version', () => {
        setAccessibilityTestPage()

        cy.injectAxe()
        cy.window().its('axe.version').should('equal', '4.14.1')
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
        const reportFolder = 'cypress/accessibility/axe-core-compatibility'
        const generatedAfter = Date.now()

        setAccessibilityTestPage()
        Cypress.config('accessibilityFolder', reportFolder)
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
})