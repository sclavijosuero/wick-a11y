import cypress from 'eslint-plugin-cypress'
import noOnlyTests from 'eslint-plugin-no-only-tests'

export default [
    { ignores: ['node_modules/**', 'cypress/accessibility/**', 'videos/**'] },
    cypress.configs.recommended,
    {
        files: ['**/*.js', '**/*.mjs'],
        plugins: { 'no-only-tests': noOnlyTests },
        rules: { 'no-only-tests/no-only-tests': 'error' },
    },
]
