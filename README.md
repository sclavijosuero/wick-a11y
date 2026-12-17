# wick-a11y

**wick-a11y** is a Cypress plugin for configurable accessibility analysis supporting WCAG 2.2 (A–AAA).
It provides a detailed list of violations in the Cypress log, visual feedback directly in the Cypress runner as well as voice feedback, and generates a comprehensive, severity-based HTML report that includes per-violation details, fix guidance, and a screenshot with interactive elements for each accessibility issue. The plugin uses axe-core directly to deliver comprehensive accessibility testing.

![wick-a11y Overview](/images/full-overview.gif)

For a detailed guide on setting up and using this plugin to maximize its benefits, please refer to my articles:
  - ["WICK-A11Y Cypress Plugin: Your Unstoppable Ally for Smashing Accessibility Barriers, Cool as John Wick!"](https://dev.to/sebastianclavijo/wick-a11y-cypress-plugin-your-unstoppable-ally-for-smashing-accessibility-barriers-cool-as-john-wick-280a)
  - ["WICK-A11Y "Chapter" 1.2.1 - Voice Support: The Accessibility Cypress Plugin that Talks More Than John Wick in His Movies"](https://dev.to/sebastianclavijo/wick-a11y-v121-voice-the-accessibility-cypress-plugin-that-talks-more-than-john-wick-in-his-movies-8c8)
  - ["WICK-A11Y 1.4.0: Not Everything Needs to Fail a Test!"](https://dev.to/sebastianclavijo/wick-a11y-140-not-everything-needs-to-fail-a-test-1pe5)

Or the videos:
  - ["WICK-A11Y ACCESSIBILITY PLUGIN VIDEO TUTORIAL (English)"](https://www.youtube.com/watch?v=WpdrXU-6xzc)
  - ["Cypress - Accesibilidad con WICK-A11Y (Español) - Playlist"](https://www.youtube.com/playlist?list=PLJZz46d_HRpjDPUPirWAaP2NXRFX-xxGd)

---

## MAIN FEATURES

- **Comprehensive Accessibility Analysis**: Leverages axe-core® **directly** for thorough accessibility checks. Axe-core® <https://github.com/dequelabs/axe-core> is a trademark of Deque Systems, Inc. <https://www.deque.com/> in the US and other countries.
  
- **Cypress Command**: Use the custom command `cy.checkAccessibility()` to run checks smoothly.

- **Configurable**:
  - Customize which impact levels (severities), rules, and guidelines to include.
  - Configure specific impact levels to determine which should fail the test and which should act only as warnings, providing detailed feedback.

- **Summary of Violations**:  Provides a summary for each test in the Cypress Log, detailing accessibility violations categorized by their severity.
  
- **Detailed Violation Information**:
  - Displays detailed accessibility violation information in both the Cypress log and the browser console.
  - Visually highlights affected DOM elements on the page, enclosing them in color-coded boxes based on severity.
  - When available, uses `data-cy`, `data-testid`, `data-test`, `data-qa`, and `data-test-id` selectors to identify accessibility violations. **_(NEW in v2.3.0)_**

- **Custom Styling**: Supports custom styling for accessibility issues based on severity level at the test level.

- **Interactive Console**:
  - **From the Cypress Log**: Hover over a violation to highlight the affected DOM element on the page. Click it to view detailed issue information in the browser console.
  - **From the Cypress Runner**: Hover over any DOM element with a violation to highlight it visually and display a tooltip with the violation details.

- **HTML Reports**:
  - **Out of the box**, ready to use with no additional setup.
  - Comprehensive severity-based report of accessibility issues, including detailed information and clear fix recommendations.
  - **WCAG 2.2 AAA-compliant** reports, with **full keyboard navigation**. **_(NEW in v2.3.0)_**
  - **Fully responsive design**, optimized for mobile devices with improved layout and usability. **_(NEW in v2.3.0)_**.
  - Two types of reports: **_(NEW in v2.5.0)_**
    - **Detailed** - Stylish card layout with an **enhanced screenshot** view featuring **interactive elements** for each accessibility issue, enabling improved visualization and exploration (the HTML includes embedded JavaScript code). **_(NEW in v2.4.0)_**
    - **Basic** - Compact and minimalistic layout, with screenshots without interactive elements (smaller file size, only HTML5 and CSS3 code). **_(NEW in v2.5.0)_**
  - **Dark mode**, designed to reduce eye strain and optimize contrast for low-light environments. **_(NEW in v4.0.0)_**.

- **Terminal Reports**: Generates terminal reports in a clear tabular format, including details of each violation and guidance on how to fix them.

- **Voice Support**: Provides audible information for accessibility issues at the suite level, test level, violation type level, and DOM element level, helping users identify issues through voice feedback.

- **Cypress v16.x+ Support**: Fully supported in Cypress v16 **_(NEW in v4.0.0)_**.

> ✔️ **Before launching the accessibility analysis, ensure what you want to analyze is fully rendered on the page.**
> 
> ✔️ **The plugin analyzes DOM elements that are visible in the browser viewport as per the axe-core® plugin (it will not include hidden elements).**

> ⚠️ **IMPORTANT: Starting in the new version of `wick-a11y` (v4.0.0), it no longer relies on `cypress-axe`, but instead integrates directly with `axe-core`. This ensures that future major releases of Cypress are no longer dependent on the maintenance of the `cypress-axe plugin.**

---

## TABLE OF CONTENT

- [MAIN FEATURES](#main-features)
- [TABLE OF CONTENT](#table-of-content)
- [INSTALATION](#instalation)
- [COMPATIBILITY](#compatibility)
  - [Cypress v16+](#cypress-v16)
  - [Cypress v15.10.0+ (below v16)](#cypress-v151000-below-v16)
  - [Cypress v14](#cypress-v14)
  - [Cypress v12 and v13](#cypress-v12-and-v13)
- [MIGRATION FROM v3 TO v4](#migration-from-v3-to-v4)
- [CONFIGURATION](#configuration)
- [API REFERENCE](#api-reference)
  - [`cy.checkAccessibility(context, options)`](#cycheckaccessibilitycontext-options)
    - [Options](#options)
    - [Context](#context)
- [USAGE EXAMPLES](#usage-examples)
- [RESULTS PRESENTATION](#results-presentation)
  - [Summary of Violations](#summary-of-violations)
  - [Violation Details in Browser Console from Cypress Log](#violation-details-in-browser-console-from-cypress-log)
  - [Violation Details in Tooltip when Hovering over a DOM Element on the Page](#violation-details-in-tooltip-when-hovering-over-a-dom-element-on-the-page)
  - [Accessibility Voice](#accessibility-voice)
    - [Suite Level](#accessibility-voice-for-analysis-at-suite-level-in-cypress-log)
    - [Test Level](#accessibility-voice-for-analysis-at-test-level-in-cypress-log)
    - [Violation Type Level](#accessibility-voice-for-analysis-at-violation-type-level-in-cypress-log)
    - [DOM Element Level in Cypress Log](#accessibility-voice-for-analysis-at-dom-element-level-in-cypress-log)
    - [DOM Element Level in the Web Page](#accessibility-voice-for-analysis-at-dom-element-level-in-the-web-page)
  - [Custom Styles Based on Severity](#custom-styles-based-on-severity)
  - [HTML Reports](#html-reports)
    - [Reports Location](#reports-location)
    - [Reports Content](#reports-content)
    - [Report Types](#report-types)
      - [Detailed Report (Default)](#detailed-report-default)
      - [Basic Report](#basic-report)
  - [Terminal Report](#terminal-report)
  - [JSON Report (Machine-Readable)](#json-report-machine-readable)
- [KNOWN LIMITATIONS](#known-limitations)
- [LICENSE](#license)
- [CONTRIBUTING](#contributing)
- [CHANGELOG](#changelog)
- [EXTERNAL REFERENCES](#external-references)


## INSTALATION

`wick-a11y` declares `cypress` (`>=16.0.0`) as a **peer dependency**: it is a plugin for the Cypress installation that is already in your project, so it does not install its own copy of Cypress. Install it in two steps:

1. Make sure your project has Cypress v16 or later (see [COMPATIBILITY](#compatibility) for the required Node.js versions). If it is not installed yet:

   ```sh
   npm install cypress --save-dev
   ```

2. Install wick-a11y:

   ```sh
   npm install wick-a11y --save-dev
   ```

If Cypress is missing, npm 7 or later also installs it automatically to satisfy the peer dependency, but it is recommended to add it explicitly to your own `package.json` so you control its version. If your project uses an older Cypress version, npm reports a peer dependency conflict; in that case install the wick-a11y version listed for your Cypress version in [COMPATIBILITY](#compatibility) (for example `npm install wick-a11y@3 --save-dev` for Cypress v15.10+ below v16).

`wick-a11y` includes `axe-core` as a runtime dependency and integrates the required Cypress commands directly. No separate `cypress-axe` installation is required.


## COMPATIBILITY 

### Cypress v16+

- Use wick-a11y *v*4.0.0 or greater
- Use of `cy.env` and `Cypress.expose` (https://docs.cypress.io/app/references/migration-guide#Migrating-away-from-Cypressenv)
- Cypress v16 requires Node.js 22, 24, or 26 and later. Node.js 20 and 25 are not supported by Cypress v16.
- This project is tested with Node.js 24, Cypress 16.5.x, and axe-core 4.14.x.

For the v3-to-v4 upgrade steps—including how to handle an existing `cypress-axe` dependency—see [Migration from v3 to v4](#migration-from-v3-to-v4). The required `injectAxe`, `configureAxe`, and `checkA11y` commands are provided by wick-a11y and are backed directly by `axe-core`.

> **Developing wick-a11y itself** (not needed to use the plugin): the repository's linting uses ESLint 10, which requires Node.js 20.19.0+, 22.13.0+, or 24+ and flat configuration (`eslint.config.mjs`); legacy `.eslintrc` configuration is not supported. Combined with Cypress v16, the development toolchain requires Node.js 22.13.0+ on the Cypress-supported release lines.

### Cypress v15.10.0+ (below v16)

- Use wick-a11y *v*3.0.0 or greater (Cypress v16 requires wick-a11y *v*4.0.0 or greater)
- Use of `cy.env` and `Cypress.expose` (https://docs.cypress.io/app/references/migration-guide#Migrating-away-from-Cypressenv)
- Cypress v15 requires Node.js 20.1.0+, 22, or 24 and later (Node.js 25 is supported), which is different from the Node.js versions supported by Cypress v16.

### Cypress v15.0.0 - v15.9.0

- Use wick-a11y *v*2.2.0 through *v*2.5.0. Versions *v*3.0.0 and later require Cypress *v*15.10.0 or greater.
- Uses axe-core® directly for accessibility analysis.

### Cypress v14

- Use wick-a11y *v*2.0.0 through *v*2.1.0. Version *v*2.2.0 and later are not compatible with Cypress *v*14.
-  ⚠️ **Not officially tested** with Cypress *v*14.0.0 to *v*14.0.2 (but should work).


### Cypress v12 and v13

- Use  wick-a11y *v*1.4.0 or earlier
- Uses axe-core® directly for accessibility analysis.
- If you want to install wick-a11y *v*1.4.0 or earlier in a Cypress 14.0.3 project you will need to use the `--force` option:
   ```sh
   npm install wick-a11y --save-dev --force
   ```

## MIGRATION FROM v3 TO v4

**wick-a11y v4** removes its `cypress-axe` peer dependency, includes `axe-core` directly, and registers the `injectAxe`, `configureAxe`, and `checkA11y` Cypress commands itself. The `cy.checkAccessibility()` command and the `accessibility-tasks` setup remain available without any change.

However the **wick-a11y v4** API is backward-compatible with the previous version, so no changes are required in your **test code**.

1. Make sure your project uses Cypress v16 or later (wick-a11y v4 declares it as a peer dependency), then upgrade wick-a11y:

   ```sh
   npm install --save-dev cypress@^16 wick-a11y@^4
   ```

2. In your Cypress support file, keep `import 'wick-a11y';`. If `cypress-axe` was installed and imported only to support wick-a11y, remove its import and dependency:

   ```sh
   npm uninstall cypress-axe
   ```

   If your tests also use `cypress-axe` independently, do not remove it blindly. Both packages register commands with the same names (`injectAxe`, `configureAxe`, and `checkA11y`); do not import both command providers in the same Cypress setup. Use wick-a11y's registered commands with v4, or keep the separate provider in a setup that does not also register wick-a11y.

3. Keep the existing `addAccessibilityTasks(on)` setup in `cypress.config.js`; v4 still uses it to register the plugin's Cypress tasks.

4. Review TypeScript callers and custom styles:
   - The v4 declarations use axe-core's `ElementContext` and `RunOptions` types. An omitted context is valid; when passing options as the second argument, use `undefined` as the first argument with `strictNullChecks` enabled. `null` is not part of axe-core's declared context type.
   - `includedImpacts` and `onlyWarnImpacts` accept only `'critical'`, `'serious'`, `'moderate'`, and `'minor'`; `null` is excluded from axe-core's impact type.
   - Each `impactStyling` entry must provide an `icon`; `style` is optional in v4. Add an icon to entries that previously supplied only a style.
   - `generateReport` is declared as `boolean | 'false' | 'none' | 'basic' | 'detailed'`. Prefer booleans or these declared strings in TypeScript. The runtime also normalizes the string `'true'` to the detailed report, but that string is not currently included in the TypeScript declaration.
   - `cy.checkAccessibility()` is declared to return `Cypress.Chainable<void>`. `cy.checkA11y()` also returns a Cypress chainable; the `violationCallback`, when provided, receives axe-core results.

   For example, this call is compatible with the v4 declarations, including strict null checks:

   ```typescript
   cy.checkAccessibility(undefined, {
     generateReport: 'none',
     includedImpacts: ['critical', 'serious'],
     impactStyling: {
       serious: { icon: '🟠', style: 'stroke: #FFA66A; stroke-width: 7;' }
     },
     runOnly: ['wcag2a', 'wcag2aa']
   });
   ```


## CONFIGURATION

1. First, in your **`cypress.config.js`** file import `wick-a11y/accessibility-tasks`, and add the line `addAccessibilityTasks(on)` within the **`setupNodeEvents`** function,  to include the accessibility tasks:

```javascript
const { defineConfig } = require("cypress");

// Import the accessibility tasks from wick-a11y plugin
const addAccessibilityTasks = require('wick-a11y/accessibility-tasks');

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // Add accessibility tasks
      addAccessibilityTasks(on);
    },
    
    // ... rest of the configuration
  },
});
```

2. Then import the custom commands in your **test file** or your **`cypress/support/e2e.js`** file:

```javascript
import 'wick-a11y';
```

The package provides the following axe-core commands directly, so importing `cypress-axe` separately is not necessary:

- `cy.injectAxe()` – injects axe-core into the current document.
- `cy.configureAxe(configuration)` – configures axe-core for the current document.
- `cy.checkA11y(context, options, violationCallback, skipFailures)` – runs an axe-core check.

3. 👉 Accessibility HTML reports will be generated in the folder **`cypress/accessibility`** by default. This folder can be changed by including the configuration parameter **`accessibilityFolder`** in **`cypress.config.js`**.

```javascript
module.exports = defineConfig({
  // [...]
  accessibilityFolder: 'cypress/your-accessibility-reports-folder',
  // [...]
});
```

4. 👉 By default, a detailed HTML report of accessibility violations is generated whenever issues are detected during the analysis. This behavior can be modified by setting the Cypress environment variable `generateReport`.
Acepted values:
  - `detailed` – Generates a detailed HTML accessibility report (default). Also accepted `true`.
  - `basic` – Generates a simplified, minimalistic HTML accessibility report.
  - `none` – Disables report generation entirely. Also accepted `false`.

This can be overridden by using the `generateReport` option when calling the `checkAccessibility()` command.

👉 To also get a **machine-readable JSON report** (for CI integrations like GitHub Job Summaries, PR comments or dashboards), set the Cypress environment variable `generateJsonReport` to `true`, or pass the `generateJsonReport: true` option to `checkAccessibility()`. See [JSON Report (Machine-Readable)](#json-report-machine-readable).


5. 👉 By default, the voice feature is disabled. To enable it, set the exposed Cypress environment variable **`enableAccessibilityVoice`** to **`true`**. This will only take effect when you execute tests in the Cypress runner (`npx cypress open`).

---

Starting in Cypress v15.10.0, you can configure **wick-a11y* using the two environment variables `generateReport` and `enableAccessibilityVoice` in either of these ways: as regular (non-exposed) Cypress environment variables, or as exposed Cypress environment variables.

Option A: Set it as a regular non-exposed Cypress env var in three different ways:

- Including it in the **`cypress.env.json`** file
    
    ```json
    {
          "enableAccessibilityVoice": true
    }
    ```

- Providing it as a command line argument `--env` in the terminal when opening the Cypress runner.
    
    ```shell
    npx cypress open --env enableAccessibilityVoice=true
    ```

- Including it within the **`env`** property in the **`cypress.config.js`** file
    
    ```javascript
    module.exports = defineConfig({
          // [...]
          env: {
                enableAccessibilityVoice: true
          }
          // [...]
    });
    ```

Option B: Set it as an exposed Cypress env var in two different ways:

- Providing it as a command line argument `--expose` in the terminal when opening the Cypress runner.
    
    ```shell
    npx cypress open --expose enableAccessibilityVoice=true
    ```

- Including it within the **`expose`** property in the **`cypress.config.js`** file
    
    ```javascript
    module.exports = defineConfig({
          // [...]
          expose: {
                enableAccessibilityVoice: true
          }
          // [...]
    });
    ```
> ⚠️ **Note:** If enableAccessibilityVoice is defined both as exposed and non-exposed, the non-exposed value takes priority.

---

## API REFERENCE

### cy.checkAccessibility(context, options)

Cypress custom command to check the accessibility of a given context using axe-core®. Only considers DOM elements that are visible on the screen. For details on parameters and options, refer to [Axe-core® Documentation](https://www.deque.com/axe/core-documentation/api-documentation/) and [Axe-core® GitHub](https://github.com/dequelabs/axe-core).

- **`context`**: (optional) Defines the scope of the analysis using axe-core's `ElementContext` type. It can be a selector, DOM node, selector list, `NodeList`, or an object with `include` and/or `exclude` selectors. Frame and shadow-DOM selectors use axe-core's selector forms; see the linked axe-core documentation for details.
  For example, an object can select content to include and/or exclude:
  
  - **`exclude`**: (optional) *From axe-core®* - Elements that should not be tested. Format: CSS Selector or Array of CSS selectors.
  
    E.g.1 `'button'` equivalent to `['button']`.
    
    E.g.2 `'input, .container, [data-cy="submission"]'` equivalent to `['input', '.container', '[data-cy="submission"]']`.

  - **`include`**: (optional) *From axe-core®* - Elements that should be tested. Format: CSS Selector or Array of CSS selectors.
  
    E.g. `'[data-cy="header"]'`
   
- **`options`**: (optional) Object with options to configure the accessibility check.
  
  - **`generateReport`**: (optional) *From WICK-A11Y* - Generate a html report with the accessibility violations.
  
    Options:
      - `true` or `'detailed'`: Default option. Generate a detailed html report with Cards design.
      - `'basic'`: Generate a basic html report (also smaller file size).
      - `false`, `'false'`, or `'none'`: Do not generate html report of violations.

    The v4 TypeScript declaration accepts `boolean | 'false' | 'none' | 'basic' | 'detailed'`. At runtime, the string `'true'` is also normalized to `'detailed'`, but it is not included in the declared type; prefer `true` in TypeScript.

    **⚠️ IMPORTANT**: If the `checkAccessibility()` command includes the **`generateReport` option**, it will override the value of the **`generateReport` environment variable**.

  - **`generateJsonReport`**: (optional) *From WICK-A11Y* - Record the result of the check (also when no violations are found) in the aggregated machine-readable report **`accessibility-results.json`** in the accessibility folder. Independent of `generateReport`, so you can have both HTML and JSON reports.

    Default: `false`. Can also be set with the `generateJsonReport` environment variable (regular or exposed); the command option takes precedence.

  - **`includedImpacts`**: (optional) *From wick-a11y* - Impact levels that fail the test. The v4 TypeScript declaration accepts only `'critical'`, `'serious'`, `'moderate'`, and `'minor'` (axe-core's nullable impact type is narrowed to exclude `null`).
  
    Default: `['critical', 'serious']`.

    Examples:
      - `{ includedImpacts: ['critical', 'serious'] }` - Analysis will fail with critical or serious violations. No other severities will be considered.
      - `{ includedImpacts: ['critical', 'serious', 'moderate', 'minor'] }` - Analysis will fail with critical, serious, moderate or minor violations.

  - **`onlyWarnImpacts`**: (optional) *From WICK-A11Y* - Impact levels that produce a warning without failing the test. The v4 TypeScript declaration accepts only `'critical'`, `'serious'`, `'moderate'`, and `'minor'`.
  
    Default: `[]`.

    Examples:
      - `{ includedImpacts: ['critical', 'serious'], onlyWarnImpacts: ['moderate', 'minor'] }` - Analysis will fail with critical and serious violations, and will just provide a warning for moderate and minor violations.
      - `{ includedImpacts: [], onlyWarnImpacts: ['critical', 'serious'] }` - Analysis will provide a warning for critical and serious violations, but will not fail. No other severities will be considered.
      - `{ includedImpacts: [], onlyWarnImpacts: ['critical', 'serious', 'moderate', 'minor'] }` - Analysis will provide a warning for critical, serious, moderate and minor violations, but will not fail.
      - `{ includedImpacts: ['critical', 'serious', 'moderate'], onlyWarnImpacts: ['moderate', 'minor'] }` - If there is overlapping between includedImpacts and onlyWarnImpacts, the includedImpacts configuration will have precedence, so in this case 'moderate' violations will make the test to fail even when also included in the warning list.

  - **`impactStyling`**: (optional) *From WICK-A11Y* - An object with an entry for each impact level you would like to override the plugin defaults ('critical', 'serious', 'moderate', 'minor').
  
    Each impact level entry must provide an `icon` for the Cypress runner; its `style` is optional and specifies the CSS style for the highlighted element. This matches the v4 TypeScript declaration (`icon` required, `style` optional).
    The styles passed in this option will override the default ones used by the plugin.
  
    Default styles:
     ```javascript
     {
        critical: { icon: '🟥', style: 'fill: #DE071B; fill-opacity: 0; stroke: #DE071B; stroke-width: 8; stroke-linejoin: round; stroke-dasharray: 5 2;' },
        serious: { icon: '🟧', style: 'fill: #FFA66A; fill-opacity: 0; stroke: #FFA66A; stroke-width: 8; stroke-linejoin: round; stroke-dasharray: 5 2;' },
        moderate: { icon: '🟨', style: 'fill: #ECDE05; fill-opacity: 0; stroke: #ECDE05; stroke-width: 8; stroke-linejoin: round; stroke-dasharray: 5 2;' },
       minor: { icon: '🟦', style: 'fill: #4598FF; fill-opacity: 0; stroke: #4598FF; stroke-width: 8; stroke-linejoin: round; stroke-dasharray: 5 2;' },
       fixme: { icon: '🛠️' }
     }
     ```
   
  - **`retries`**: (optional) *From wick-a11y* - Number of times to retry the check if there are initial findings.
  
    Default: `0`.
   
  - **`interval`**: (optional) *From wick-a11y* - Number of milliseconds to wait between retries.
  
    Default: `1000`.
   
  - **`runOnly`**: (optional) *From axe-core®* - List to specify which rules are executed.
  
    Default: `['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']`.
   
    > ⚠️ **IMPORTANT:**  You must include all the rules (tags) that you want to execute in your analysis in this list. 
    > 
    > For example, if you want to run WCAG 2.2 AAA and all the previous versions of that standard (wcag2a, wcag2aa, wcag2aaa, wcag21a, wcag21aa, wcag21aaa, wcag22a, wcag22aa, , wcag22aaa), you need to list them explicitly. Otherwise, only the rules specific to WCAG 2.2 AAA will be executed.
   
  - **`rules`**: (optional) *From axe-core®* - Enable or disable rules using the enabled property.

    E.g. `{ 'color-contrast': { enabled: false }, 'valid-lang': { enabled: false } }`.
   
  - **`reporter`**: (optional) *From axe-core®* - Which reporter to use.
    
    E.g. `'v2'`.
   
  - **`resultTypes`**: (optional) *From axe-core®* - Limit which result types are processed and aggregated. This can be useful for improving performance on very large or complicated pages when you are only interested in certain types of results.
    
    E.g. `['violations', 'incomplete', 'inapplicable']`.
   
  - **`selectors`**: (optional) *From axe-core® and wick-a11y* - Return CSS selector for elements optimized for readability. If data-* test atributes are found () it will return them, other wise will return the selectors provided by axe-core®.
  
    Default: `true`.
   
  - **`ancestry`**: (optional) *From axe-core®* - Return CSS selector for elements, with all the element's ancestors.
  
    Default: `false`.
   
  - **`xpath`**: (optional) *From axe-core®* - Return xpath selectors for elements.
  
    Default: `false`.
   
  - **`absolutePaths`**: (optional) *From axe-core®* - Use absolute paths when creating element selectors.
  
    Default: `false`.
   
  - **`iframes`**: (optional) *From axe-core®* - Tell axe to run inside iframes.
  
    Default: `true`.
   
  - **`elementRef`**: (optional) *From axe-core®* - Return element references in addition to the target.
  
    Default: `false`.
   
  - **`frameWaitTime`**: (optional) *From axe-core®* - How long (in milliseconds) axe waits for a response from embedded frames before timing out.
  
    Default: `60000`.
   
  - **`preload`**: (optional) *From axe-core®* - Any additional assets to preload before running rules.
  
    Default: `true`.
   
  - **`performanceTimer`**: (optional) *From axe-core®* - Log rule performance metrics to the console.
  
    Default: `false`.
   
  - **`pingWaitTime`**: (optional) *From axe-core®* - Time in milliseconds before axe-core® considers a frame unresponsive.
  
    Default: `500`.


Example: Disable report, include only critical, serious, and moderate violations, and apply only the standards WCAG 2.0A, WCAG 2.0AA, and Best Practices.

```javascript
cy.checkAccessibility(undefined, {
  generateReport: false,
  includedImpacts: ['critical', 'serious', 'moderate'],
  runOnly: ['wcag2a', 'wcag2aa', 'best-practice']
});
```

Example: Use custom styles for accessibility violations with serious, moderate, and minor severity levels, and use a custom icon for "fixme". For critical violations, the default style will be used.

```javascript
const customImpactStyling = {
  serious:  { icon: '🟢', style: 'fill: #42C600; fill-opacity: 0; stroke: #42C600; stroke-width: 7;' },
  moderate: { icon: '🟣', style: 'fill: #886DE7; fill-opacity: 0.3; stroke: #886DE7; stroke-width: 6; stroke-dasharray: 5,3;' },
  minor:    { icon: '🔵', style: 'fill: #4598FF; fill-opacity: 0; stroke: #4598FF; stroke-width: 14; ' },
  fixme:    { icon: '🪓' }
 }

  cy.checkAccessibility(undefined, { impactStyling: customImpactStyling, includedImpacts: ['critical', 'serious', 'moderate', 'minor'] })
```


## USAGE EXAMPLES

**Basic Usage**

In this basic usage example, the `cy.checkAccessibility()` function is called without parameters, so it will perform an accessibility analysis with the default configuration:

- Analyze the entire page document.
- Include elements with impact levels 'critical' and 'serious'.
- Run the rules for WCAG 2.0 Level A, WCAG 2.0 Level AA, WCAG 2.1 Level A, WCAG 2.1 Level AA, and best practices.
- Generate an HTML report for the identified violations.

> ⚠️ Before launching the accessibility analysis, ensure that what you want to analyze is fully rendered on the page. Only DOM elements that are visible in the browser viewport will be considered, as per the axe-core® plugin (hidden elements will be ignored).**
>
> ⚠️ **Accessibility analysis can take some time, so it is recommended to increase the _`defaultCommandTimeout`_ when running an accessibility test. You can configure this timeout either directly when defining the test or in your _`cypress.config.js`_ file.**


```javascript
describe('Accessibility Test', () => {
  beforeEach(() => {
    cy.visit('http://example.com');
  });

  it('should check accessibility of the page', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility();
  });
});
```

**Specify Context and Options Usage**

```javascript
describe('Accessibility Tests', { tags: ['@accessibility'] }, () => {
  beforeEach(() => {
    cy.visit('http://example.com');
  });

  it('Default analysis', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility();
  });

  it('All severity levels make test to fail', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility(undefined, { includedImpacts: ['critical', 'serious', 'moderate', 'minor'] });
  });

  it('Severities "critical" and "serious" fail test and severities "moderate" and "minor" provide warnings', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility(undefined, { includedImpacts: ['critical', 'serious'] , onlyWarnImpacts: ['moderate', 'minor'] });
  });

  it('All severity levels provide warnings (test not to fail)', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility(undefined, { includedImpacts: [], onlyWarnImpacts: ['critical', 'serious', 'moderate', 'minor'] });
  });

  it('Disable rules "contrast" and "valid-lang"', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility(undefined, { rules: { 'color-contrast': { enabled: false }, 'valid-lang': { enabled: false } } });
  });

  it('Disable report generation', { defaultCommandTimeout: 15000 }, () => {
    // Also generateReport: false
    cy.checkAccessibility(undefined, { generateReport: 'none', includedImpacts: ['critical', 'serious', 'moderate', 'minor'] });
  });

  it('Basic report generation', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility(undefined, { generateReport: 'basic', includedImpacts: ['critical', 'serious', 'moderate', 'minor'] });
  });

  it('Detailed report generation', { defaultCommandTimeout: 15000 }, () => {
    // Default is 'detailed' report, so it can be omited generateReport option
    cy.checkAccessibility(undefined, { generateReport: 'detailed', includedImpacts: ['critical', 'serious', 'moderate', 'minor'] });
  });

  it('Provide context as CSS selector and only best-practice', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility(['div[role="banner"]', 'ul'], { includedImpacts: ['critical', 'serious', 'moderate', 'minor'], runOnly: ['best-practice'] });
  });

  it('Provide context as HTML Element and all levels of severity', { defaultCommandTimeout: 15000 }, () => {
    cy.document().then((doc) => {
      const navigation = doc.getElementById('my-navigation');
      if (navigation) {
        cy.checkAccessibility(navigation, { includedImpacts: ['critical', 'serious', 'moderate', 'minor'] });
      }
    });
  });

  it('Provide context as HTML NodeList', { defaultCommandTimeout: 15000 }, () => {
    cy.document().then((doc) => {
      cy.checkAccessibility(doc.querySelectorAll('div[role="banner"], ul'), { includedImpacts: ['critical', 'serious', 'moderate', 'minor'] });
    });
  });

  it('Provide context as "exclude" and "include"', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility({ exclude: 'li', include: 'li:nth-child(2)' }, { includedImpacts: ['critical', 'serious', 'moderate', 'minor'] });
  });

  it('Custom colors by severity', {defaultCommandTimeout: 15000}, () => {
    const customImpactStyling = {
        critical: { icon: '🔴', style: 'fill: #DE071B; fill-opacity: 0; stroke: #DE071B; stroke-width: 10;' },
        serious:  { icon: '🟢', style: 'fill: #42C600; fill-opacity: 0; stroke: #42C600; stroke-width: 7;' },
        moderate: { icon: '🟣', style: 'fill: #886DE7; fill-opacity: 0.3; stroke: #886DE7; stroke-width: 6; stroke-dasharray: 5,3;' },
        minor:    { icon: '🔵', style: 'fill: #4598FF; fill-opacity: 0; stroke: #4598FF; stroke-width: 14; ' },
        fixme:    { icon: '🪓' }
    }

    cy.checkAccessibility(undefined, { impactStyling: customImpactStyling, includedImpacts: ['critical', 'serious', 'moderate', 'minor'] })
  });
});
```


## RESULTS PRESENTATION

All the accessibility violations are shown in the Cypress log, ordered by severity, and are also graphically highlighted on the page, enclosed in a bounding box colored according to the severity level.

Styles by default: Critical 🟥, Serious 🟧, Moderate 🟨, Minor 🟦

Violations in `includedImpacts` fail the test. Violations in `onlyWarnImpacts` are reported as warnings and do not fail it; when an impact appears in both lists, `includedImpacts` takes precedence.

![Runner Results](/images/runner-results.png)

### Summary of Violations

For each test, it shows a summary of the accessibility violations categorized by their severity in the Cypress Log at the end of the test.

![Violations Summary](/images/violations-summary.png)

If the analysis was configured to consider accessibility issues as either a violation (failing the test) or a warning, they will be distinguished as such in the summary.

![Violations Summary with Warnings](/images/violations-summary-warnings.png)

By clicking on one of the severity groups in the summary, the details for all the violations of that severity type will be shown in the browser console.

![Summary Details per Severity Type](/images/summary-details-severity.png)


### Violation Details in Browser Console from Cypress Log

To identify, in the page, which HTML element is affected by an accessibility violation, mouseover the specific violation in the Cypress log, and that element will be highlighted on the page. To know the details about the accessibility issue, click on the violation in the Cypress log and those details will be shown in the browser console.

![Runner Console](/images/runner-console-new.png)


### Violation Details in Tooltip when Hovering over a DOM Element on the Page

When hovering over a specific DOM element with a violation on the page in the Cypress runner, the element will be highlighted graphically, and a tooltip will appear showing the violation information. This feature allows you to quickly identify and understand accessibility issues directly on the page, providing an immediate and intuitive way to address them.

![Runner Screen](/images/runner-screen.png)


### Custom Styles Based on Severity

It is possible to configure styles for the different types of violation severity beyond the default red, orange, yellow, and blue.

Configured custom styles are displayed in the Cypress runner:

![Configured custom styles](images/runner-custom-styles.png)

Same custom styles shown in the HTML report:


### Accessibility Voice

The wick-a11y plugin provides users with audible information about the accessibility analysis results executed in the suite. Audible analysis is available at all levels through the Cypress Log and by clicking affected DOM elements directly on the web page in the Cypress runner. Accessibility voice is only available when tests are run in the Cypress runner (`npx cypress open`), and the Cypress environment variable `enableAccessibilityVoice` is set to `true`.

This feature is particularly useful for users who rely on auditory information to enhance their understanding and streamline the process of accessibility testing and remediation.

The analysis at a specific level in the Cypress Log can be heard by clicking the play button beside it. While the voice is playing, the user can pause, resume, and stop the voice analysis using the respective buttons.

![Voice Buttons](/images/voice-buttons.png)


#### Accessibility Voice for Analysis at Suite Level in Cypress Log

The accessibility voice feature at the suite level in the Cypress Log provides audible feedback that summarizes the accessibility analysis for the entire test suite. This includes:

- Total number of tests run
- Number of tests passed
- Number of tests failed due to accessibility violations
- Number of tests failed for other reasons
- Number of tests skipped or pending

![Voice Suite Level](/images/voice-suite.png)

[Watch the video](/videos/README.md#accessibility-voice-for-analysis-at-suite-level-in-cypress-log "Accessibility Voice for Analysis at Suite Level in Cypress Log")


#### Accessibility Voice for Analysis at Test Level in Cypress Log

The accessibility voice feature at the test level in the Cypress Log provides audible feedback that summarizes the accessibility analysis for each individual test. This includes:

- Total number of accessibility violations
- Number of critical violations
- Number of serious violations
- Number of moderate violations
- Number of minor violations

![Voice Test Level](/images/voice-test.png)

[Watch the video](/videos/README.md#accessibility-voice-for-analysis-at-test-level-in-cypress-log "Accessibility Voice for Analysis at Test Level in Cypress Log")


#### Accessibility Voice for Analysis at Violation Type Level in Cypress Log

The accessibility voice feature at the violation type level in the Cypress Log provides audible feedback that includes:

- The number of DOM elements found with that violation
- The severity of the violation
- A description of the violation

![Voice Violation Type Level](/images/voice-violation.png)

[Watch the video](/videos/README.md#accessibility-voice-for-analysis-at-violation-type-level-in-cypress-log "Accessibility Voice for Analysis at Violation Type Level in Cypress Log")


#### Accessibility Voice for Analysis at DOM Element Level in Cypress Log

The accessibility voice feature at the DOM element level in the Cypress Log provides audible feedback that includes:

- The selector for the element
- The severity of the violation
- A description of the violation
- A summary of the actions needed to fix the issue

![Voice DOM Element Level](/images/voice-dom-element.png)

[Watch the video](/videos/README.md#accessibility-voice-for-analysis-at-dom-element-level-in-cypress-log "Accessibility Voice for Analysis at DOM Element Level in Cypress Log")


#### Accessibility Voice for Analysis at DOM Element Level in the Web Page

The wick-a11y plugin also provides accessibility voice for a DOM element by clicking directly on the colored box representing the violation in the web page. To cancel the playback, the user can simply click outside the web page area. The audible feedback provides the following information:

- The selector for the element
- The severity of the violation
- A description of the violation
- A summary of the actions needed to fix the issue

![Voice DOM Element Web Page](/images/voice-dom-element-page.png)

[Watch the video](/videos/README.md#accessibility-voice-for-analysis-at-dom-element-level-in-the-web-page "Accessibility Voice for Analysis at DOM Element Level in the Web Page")


### HTML Reports

Wick-a11y HTML accessibility reports are mostly **WCAG 2.2 AAA compliant**, supports **full keyboard navigation** and it is **mobile responsive**.

#### Reports Location

By default, all accessibility HTML reports are created in the `cypress/accessibility` folder. You can customize this location by setting the `accessibilityFolder` parameter in your `cypress.config.js` configuration file.

For each test that checks accessibility using the `cy.checkAccessibility()` command, a directory will be created in the accessibility folder.

The directory will be named in the following format:

**`Accessibility Report --- <testSpecFile> --- <testName> (<reportDate>)`**

![Accessibility Folder](/images/accessibility-folder.png)

Within the newly created test folder, you will find two files:

- `Accessibility Report.html` - This file contains the complete accessibility report, detailing the violations for that specific test.
- `Accessibility Issues Image.png` - This file includes a screenshot of the issues for visual reference.

The image file is also referenced within the HTML report.

![Accessibility Files](/images/accessibility-files.png)

#### Reports Content

Any **wick-a11y** HTML accessibility report consists of three sections

1. Report Summary

   At the beginning of the HTML report, you will find the **Report Summary**, which includes:

      - Test summary: spec name, test name, page URL, and generation timestamp
      - Accessibility configuration: context, tabs, and rules
      - Violations: total counts by severity

2. Accessibility Violations Details

   The **Accessibility Violations Details** section lists all detected accessibility issues, grouped by severity (Critical, Serious, Moderate, Minor).

   Each group includes the affected DOM elements, along with detailed information and guidance on how to fix the issues.

3. Accessibility Violations ScreenShot

   At the end of the report, there is a screenshot section that highlights the elements affected by accessibility issues, color-coded by severity.

   This section also includes a disclaimer referencing axe-core®.


#### Report Types

There are two type of reports:

1. **Detailed**
2. **Basic**

You can also skip generating HTML accessibility reports (even when accessibility issues are detected) by setting the Cypress environment variable `generateReport` to `none` or `false`.

Alternatively, you can pass the `generateReport` option with the value `'none'`, `'false'`, or `false` directly to the `checkAccessibility()` command.

When both are provided, **the command option takes precedence** over the environment variable.

E.g.

```javascript
  it('Disable report for default analysis', { defaultCommandTimeout: 15000 }, () => {
    cy.checkAccessibility(undefined, { generateReport: 'none'});
  });
```

> ⚠️ **If no accessibility issues are found, no report will be generated**.

> ✔️ **Note:** The HTML accessibility report generated by the plugin complies with all severity levels—critical, serious, moderate, and minor. It also adheres to the tags wcag2a, wcag2aa, wcag2aaa, wcag21a, wcag21aa, wcag21aaa, wcag22a, wcag22aa, wcag22aaa, and best-practice.


##### Detailed Report (Default)

A visually rich report presented in a **stylish card layout**, featuring an **enhanced screenshot view** with **interactive elements** for each accessibility issue. **Detailed is the default report**.

Accessibility issues are **grouped by severity**, with each group providing the **rule description**, **impact**, and the **affected DOM elements**.
For each affected element, you can **expand** its card to view detailed **guidance on how to fix** the accessibility issue.

This format enables better **visualization and exploration** of accessibility issues within the page.
It includes convenient controls to expand or collapse cards, scroll to the screenshot view, and return to the top of the report.

This report type includes **embedded JavaScript** for interactivity.

**_HTML Report Detailed - Desktop_**

![HTML Report Detailed Desktop](/images/html-report-detailed.png)

**_HTML Report Detailed - Mobile_**

![HTML Report Detailed Mobile](/images/html-report-detailed-mobile.png)

**_HTML Report Violation Details_**

![HTML Report Violation Details](/images/html-report-violations-details.png)

**_HTML Report Detailed - Interactive Screenshot_**

![HTML Report Detailed Interactive Screenshot](/images/html-report-detailed-screenshot.png)


##### Basic Report

A **simplified and minimalistic** HTML report with a clean layout and static screenshots (no interactive elements).

It provides the same essential data -violation summaries, issue details, and fix recommendations- but in a lighter format with a **smaller file size**, using **only HTML5 and CSS3**.

Ideal for CI/CD pipelines or environments where interactivity is not required.

**_HTML Report Basic Desktop (in dark mode)_**

![HTML Report Basic Desktop](/images/html-report-basic.png)


### Terminal Report

A tabular report containing all accessibility violation details will be generated in the Terminal. This includes a summary of violations and warnings, categorized by severity level.

![Terminal Report](/images/termnal-report.png)

### JSON Report (Machine-Readable)

For CI/CD integrations (GitHub Job Summaries, PR comments, custom dashboards, quality gates), wick-a11y can write all accessibility results of a Cypress run to a single JSON file: **`<accessibilityFolder>/accessibility-results.json`** (by default `cypress/accessibility/accessibility-results.json`).

Enable it for the whole run with an environment variable:

```shell
npx cypress run --env generateJsonReport=true
```

or per check:

```javascript
cy.checkAccessibility(null, { generateJsonReport: true })
```

How it works:

- Every check with the option enabled is recorded, **including checks without violations**, so passing pages can be counted too.
- Failing checks are recorded before the test fails.
- The file is rewritten (atomically) after each check, so it is up to date even if the run is interrupted. The first check of a `cypress run` replaces the file from a previous run.
- With test retries, only the results of the last attempt of each test are kept.
- It is independent of `generateReport`: when an HTML report is generated for a check, its path is included in `htmlReport`, so you can link to it from CI artifacts.
- When running Cypress in parallel on several machines, each machine writes its own file. Merge them (for example, concatenate the `specs` arrays) in a later CI step.

Structure (TypeScript users can import the `AccessibilityJsonReport` type from `wick-a11y`):

```jsonc
{
  "schemaVersion": 1,
  "generatedAt": "2026-12-17T11:10:05.764Z",
  "tool": { "name": "wick-a11y", "version": "4.0.0", "axeCoreVersion": "4.14.1" },
  "summary": {
    "specs": 1, "tests": 2, "checks": 3,
    "checksPassed": 1, "checksWithWarnings": 1, "checksFailed": 1,
    "violations": { "critical": 1, "serious": 0, "moderate": 0, "minor": 0, "total": 1 },
    "warnings":   { "critical": 1, "serious": 0, "moderate": 0, "minor": 0, "total": 1 }
  },
  "specs": [{
    "spec": "cypress/e2e/home.cy.js",
    "tests": [{
      "title": "home page is accessible",
      "titlePath": ["Home", "home page is accessible"],
      "attempt": 1,
      "status": "failed",                  // 'passed' | 'warning' | 'failed'
      "checks": [{
        "status": "failed",                // 'failed': includedImpacts found; 'warning': only onlyWarnImpacts found
        "url": "https://example.com/",
        "timestamp": "2026-12-17T11:10:05.445Z",
        "context": null,                   // null = whole document
        "options": { "includedImpacts": ["critical", "serious"], "onlyWarnImpacts": [], "runOnly": ["wcag2a", "wcag2aa"] },
        "summary": { "violations": { "critical": 1, "...": 0, "total": 1 }, "warnings": { "...": 0, "total": 0 } },
        "htmlReport": "cypress/accessibility/Accessibility Report --- home.cy.js --- .../Accessibility Report.html",
        "violations": [{
          "id": "image-alt",
          "impact": "critical",
          "type": "violation",             // 'violation' (fails the test) | 'warning'
          "description": "Ensure <img> elements have alternative text or a role of none or presentation",
          "help": "Images must have alternative text",
          "helpUrl": "https://dequeuniversity.com/rules/axe/4.14/image-alt?application=axeAPI",
          "tags": ["cat.text-alternatives", "wcag2a", "wcag111"],
          "nodes": [{ "target": ["#logo"], "html": "<img id=\"logo\" src=\"logo.png\">", "failureSummary": "Fix any of the following: ..." }]
        }]
      }]
    }]
  }]
}
```

The counts in `summary` are numbers of violated **rules** (as in the HTML reports); each violation lists its affected elements in `nodes`.

Example: GitHub Actions Job Summary.

```yaml
- name: Cypress accessibility tests
  run: npx cypress run --env generateJsonReport=true

- name: Accessibility summary
  if: always()
  run: |
    node -e '
      const fs = require("fs")
      const file = "cypress/accessibility/accessibility-results.json"
      if (!fs.existsSync(file)) process.exit(0)
      const { summary, specs } = JSON.parse(fs.readFileSync(file, "utf8"))
      const rows = specs.flatMap(({ spec, tests }) => tests.flatMap(({ title, checks }) =>
        checks.flatMap(({ violations }) => violations.map((v) =>
          `| ${spec} | ${title} | ${v.impact} | ${v.type} | [${v.id}](${v.helpUrl}) | ${v.nodes.length} |`))))
      const md = [
        "## Accessibility results",
        `Checks: ${summary.checks} (passed ${summary.checksPassed}, warnings ${summary.checksWithWarnings}, failed ${summary.checksFailed})`,
        "", "| Spec | Test | Impact | Type | Rule | Elements |", "|---|---|---|---|---|---|", ...rows
      ].join("\n")
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n")
    '
```

## KNOWN LIMITATIONS

- Only allows running one accessibility analysis with the command `cy.checkAccessibility()` per test.

- Only the last test run in the suite allows graphical interaction with the web page.

- The feature Voice Feedback is not supported in the _Edit in studio_ mode.

- When an element is "**Pinned**" in the Cypress Log, the accessibility voice for a DOM element by clicking directly on the colored box representing the violation on the web page is disabled (due to the behavior of the Cypress runner in the interactive page).



## LICENSE

MIT License. See the [LICENSE](LICENSE) file for more details.


## CONTRIBUTING

First off, thanks for taking the time to contribute!

To contribute, please follow the process described in **[CONTRIBUTING.md](CONTRIBUTING.md "CONTRIBUTING.md")**

And if you like the project but just don't have the time to contribute, that's fine. There are other easy ways to support the project and show your appreciation, which we would also be very happy about:
- Star the project
- Promote it on social media
- Refer this project in your project's readme
- Mention the project at local meetups and tell your friends/colleagues
- Buying me a coffee or contributing to a training session, so I can keep learning and sharing cool stuff with all of you.

<a href="https://www.buymeacoffee.com/sclavijosuero" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 40px !important;width: 150px !important;" ></a>

Thank you for your support!


## CHANGELOG


### Unreleased

- Added an opt-in **machine-readable JSON report** (`generateJsonReport` option or environment variable). All checks of a run, including the ones without violations, are aggregated in `<accessibilityFolder>/accessibility-results.json` with run totals and per spec, test and check details, for CI integrations like GitHub Job Summaries, PR comments or dashboards. TypeScript types for the report (`AccessibilityJsonReport`) are exported. Resolves feature request [#35](https://github.com/sclavijosuero/wick-a11y/issues/35) (contribution by [Markus Waldow](https://github.com/mwaldownetgo "Markus Waldow")).

### v4.0.0

- Removed the `cypress-axe` peer dependency, added `axe-core` as a runtime dependency, and integrated the `injectAxe`, `configureAxe`, and `checkA11y` commands directly (contribution by [Markus Waldow](https://github.com/mwaldownetgo "Markus Waldow")).
- Updated TypeScript declarations to use axe-core's context and run-option types, narrowed impact arrays to non-null axe impact values, made custom style icons required while allowing optional styles, and declared Cypress chainable return types (contribution by [Markus Waldow](https://github.com/mwaldownetgo "Markus Waldow")).
- Declared `cypress` (`>=16.0.0`) as a **peer dependency** of the package. wick-a11y is a plugin that runs inside the project's own Cypress installation, so it must use that single copy instead of installing another one (which a regular dependency would do), and it makes the minimum supported Cypress version explicit, with an npm warning for projects on older versions. A `devDependency` is not suitable for this because npm does not install or check dev dependencies when users install the package. Cypress also remains a `devDependency` of this repository, only so the repository can run its own tests.
- Switched the `axe-core`, `cypress`, ESLint and related tooling version specifiers to caret ranges (for example `^4.14.1` for `axe-core`) so new compatible releases are picked up, and added the missing flat ESLint configuration (`eslint.config.mjs`).
- Redesigned the **basic** and **detailed** HTML reports:
  - Light, dark and system color themes with a theme switch in the report. The choice is remembered in the browser, and text/background pairs in the dark theme meet WCAG AAA contrast (7:1).
  - Accessibility improvements in the reports themselves: skip link, current-section navigation marking, and forced-colors (high contrast) mode support.
  - Print styles that use the light theme and hide the interactive controls.
- When a check finds **no violations**, no report is generated (for any `generateReport` setting). Only the summary totals (all zero) are logged to the Cypress log and the terminal.
- API is backward-compatible with the previous version (no changes required in your test code).
- This is a major release because removing the dependency changes the package integration requirements.


### v3.0.2

- Adding typescript typings for the `generateReport` config option (contribution by [Sofia Oliveira](https://github.com/sofiaoleaeuropaea "Sofia Oliveira")).


### v3.0.1

- Support of environment variables `generateReport` and `enableAccessibilityVoice` as non-exposed as well as exposed.


### v3.0.0

- Added support for the new environment variable handling in v15.10+ (`cy.env` and `Cypress.expose`).
- Major release due a breaking change that will be introduced in the Cypress v16 release:
  - `Cypress.env` deprecated in Cypress v15.10.0 and no loger supported in Cypress v16.0.0.
- **wick-a11y v3.0.0 is not supported on versions earlier than v15.10.0**.
- Adding typescript typings for the `onlyWarnImpacts` config option (contribution by [Robby Fletcher](https://github.com/robbyfletcher "Robby Fletcher")).


### v2.5.0

- Added **Basic**, minimalistic HTML report option.
- Fixed issue where tooltips did not close correctly when resizing the browser window.

### v2.4.0

- Enhanced HTML report with **screenshots supporting interactive elements** for each accessibility issue.

### v2.3.0

- Adds accessibility analysis for WCAG 2.2 levels A, AA, and AAA.
- New improved HTML report (**Detailed**): full mobile responsive, improved usability, full keyboard navigation support, mostly WCAG 2.2 AAA compliant.
- Uses `data-cy`, `data-testid`, `data-test`, `data-qa`, and `data-test-id` selectors for accessibility violations when available.
- Displays accessibility issues in the Cypress Runner UI with dashed outlines by default.

### v2.2.0

- Supports Cypress v15.
- This v2.2.0 is not compatible with Cypress ≤v14.

### v2.1.0

- Supports cypress-axe 1.7.0
- Fix issue of Incorrect Screenshot File Path for Deeply Nested Tests and running specific tests suiteds with `--spec` (contribution by [Peter M Souza Jr](https://github.com/petermsouzajr "Peter M Souza Jr")).
- Fix issue when a test does not include acccessibility checking and it does not fail.

### v2.0.1

- Fix issue of Incorrect Screenshot File Path for Deeply Nested Tests https://github.com/sclavijosuero/wick-a11y/issues/21 (contribution by [Peter M Souza Jr](https://github.com/petermsouzajr "Peter M Souza Jr")).

### v2.0.0

- wick-a11y plugin migrated to Cypress v14.0.3.
- Resolve dependency tree issues when installing wick-a11y in a Cypress v14.0.3 project.

### v1.4.0

- Added option `onlyWarnImpacts` with list of violations severities to include in the analysis to provide a warning, but not to fail.
- Copy violations screenshot to html report folder instead of moving (to add compatibility with Allure reporter).

### v1.3.0

- Added types for command checkAccessibility.
- Limit size of image in HTML report to 1920px width (contribution by [James Wadley](https://github.com/w4dd325 "James Wadley")).
- Use of Cypress 13.17.0 to run package tests.

### v1.2.2

- Fix issue in creating HTML reports caused by isNodeList() left behind in the refactor into multiple source files.

### v1.2.1

- Fix issue with voice buttons not showing for a test when retries.openMode:0 in cypress.config.js.

### v1.2.0

- Added support for voice in the Cypress Log and when clicking on DOM elements with violations on the page.
- Introduced a new summary for each test in the Cypress Log, detailing accessibility violations categorized by their severity.

### v1.1.2

- Fix issue with `accessibilityFolder` configuration parameter when missing char `/` at the end.
- Add axe-core® to the source code and documentation to be compliant with Deque trademark.
- Created `.gitignore`.

### v1.1.1

- Fix issue regarding highlighting violation when hovering in the cypress runner during the analysis screenshot .
- Fix reported issue when multiple retries are enabled https://github.com/sclavijosuero/wick-a11y/issues/2.

### v1.1.0

- Implemented tooltip with violations details when hovering over DOM Element in the Cypress runner.
- Change color highlighted DOM elements from the Cypress log to match color used when hovering.

### v1.0.1

- Fix typo in README.md.

### v1.0.0

- Initial release with core functionalities.
- Comprehensive configuration options for AXE analysis.
- Detailed logging and report generation for accessibility violations.

## EXTERNAL REFERENCES

- [**W3C Org** — Official Web Accessibility Evaluation Tools List](https://www.w3.org/WAI/test-evaluate/tools/list/ "W3C Org — Official Web Accessibility Evaluation Tools List")

- [**Cypress.io Official Documentation** — Accessibility Testing](https://docs.cypress.io/app/guides/accessibility-testing "Cypress.io Official Documentation — Accessibility Testing")

- [**Cypress.io Official Blog** — Mark Noonan: Open Source Accessibility Plugins in Cypress](https://www.cypress.io/blog/open-source-accessibility-plugins-in-cypress "Cypress.io Official Blog — Mark Noonan: Open Source Accessibility Plugins in Cypress")

- [**TestGuild Testing Tool Matcher** — Cypress Resource: wick-a11y](https://testguild.com/tools/cypress "TestGuild Testing Tool Matcher — Cypress Resource: wick-a11y")

- [**testdev.tools** — Hand-Picked Software Testing Tools & Resources: wick-a11y](https://testdev.tools/wick-a11y/ "testdev.tools — Hand-Picked Software Testing Tools & Resources: wick-a11y")

- [**digitala11y.com** — Open Source Accessibility Testing Tools Roundup](https://www.digitala11y.com/open-source-accessibility-tools/ "digitala11y.com — Open Source Accessibility Testing Tools Roundup")

***

- [**Vitaly Skadorva**](https://www.linkedin.com/in/vitalyskadorva/ "Vitaly Skadorva") — Book (Chapter 9): [Ultimate Web Automation Testing with Cypress (Second Edition): Master End-to-End, Component, API, Accessibility, Visual, AI-Assisted Testing, CI/CD, and Cypress Cloud](https://www.amazon.com/s?k=9788169646925&i=stripbooks&linkCode=qs "Ultimate Web Automation Testing with Cypress (Second Edition): Master End-to-End, Component, API, Accessibility, Visual, AI-Assisted Testing, CI/CD, and Cypress Cloud")

***

- [**Joan Esquivel Montero**](https://www.linkedin.com/in/joanesquivel/ "Joan Esquivel Montero") — Video: [Cypress Accessibility Testing powered by WICK-A11Y](https://www.youtube.com/watch?v=LVxyJMW6EJw "Cypress Accessibility Testing powered by WICK-A11Y"), and [Spanish version](https://www.youtube.com/watch?v=96Sz2QCXE7I "Spanish version")

- [**Ioan Solderea**](https://www.linkedin.com/in/%F0%9F%95%B5ioan-s-b0928516/ "Ioan Solderea") — Video: [European Accessibility Act 2025: Compliance Deadline Nears – How Cypress.io Can Save Your Business](https://www.youtube.com/watch?v=joP3TNdLjF8 "European Accessibility Act 2025: Compliance Deadline Nears – How Cypress.io Can Save Your Business")

- [**Gleb Bahmutov**](https://www.linkedin.com/in/bahmutov/ "Gleb Bahmutov") — Video: [Check Page Accessibility Using wick-a11y Plugin](https://www.youtube.com/watch?v=G1tpXv0hv0s "Check Page Accessibility Using wick-a11y Plugin")

- [**Ioan Solderea**](https://www.linkedin.com/in/%F0%9F%95%B5ioan-s-b0928516/ "Ioan Solderea") — Video: [Wick A11y – Cypress Plugin for Automated Accessibility Checks](https://www.youtube.com/watch?v=joP3TNdLjF8 "Wick A11y – Cypress Plugin for Automated Accessibility Checks")

***

- [**Gleb Bahmutov**](https://www.linkedin.com/in/bahmutov/ "Gleb Bahmutov") — Cypress Tips Newsletter: [Sept 2024 - WICK-A11Y plugin with voice support](https://cypresstips.substack.com/i/149058474/wick-ay-plugin-with-voice-support "Sept 2024 - WICK-A11Y plugin with voice support"), and [Dec 2024 - Sebastian Clavijo's WICK-A11Y](https://cypresstips.substack.com/i/153579922/sebastian-clavijo-suero "[Dec 2024 - Sebastian Clavijo's WICK-A11Y") 

- [**Dawid Dylowicz**](https://www.linkedin.com/in/dawid-dylowicz/ "Dawid Dylowicz") — Newsletter: [Software Testing Weekly Issue 235](https://softwaretestingweekly.com/issues/235 "Software Testing Weekly Issue 235 ")

- [**Pritesh Usadadiya**](https://www.linkedin.com/company/software-testing-notes/posts/ "Pritesh Usadadiya") — Newsletter: [Software Testing Notes Issue 141](https://softwaretestingnotes.substack.com/p/issue-141-software-testing-notes "Software Testing Notes Issue 141")

- [**James Wadley**](https://www.linkedin.com/in/w4dd325/ "James Wadley") — Blog: [Let's talk about wick-a11y…](https://dev.to/w4dd325/lets-talk-about-wick-a11y-1afa "Let's talk about wick-a11y…")

- [**Vitaly Skadorva**](https://www.linkedin.com/in/vitalyskadorva/ "Vitaly Skadorva") — Blog: [Accessible web testing with Cypress and wick-a11y](https://dev.to/vitalyskadorva/accessible-web-testing-with-cypress-and-wick-a11y-2ppb "Accessible web testing with Cypress and wick-a11y")

- and [**many more...**](https://sclavijosuero.github.io/#plugin-feature-wick-a11y "many more...")