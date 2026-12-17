const { defineConfig } = require("cypress");
const fs = require('node:fs/promises')
const path = require('node:path')

// Import the accessibility tasks from the accessibility-tasks.js file
const addAccessibilityTasks  = require('./src/accessibility-tasks');

const readLatestAccessibilityReport = async ({ folderPath, generatedAfter }) => {
  const reportFolder = path.resolve(folderPath)
  const deadline = Date.now() + 10000

  const pollForReport = async () => {
    if (Date.now() >= deadline) {
      throw new Error(`No accessibility report generated in ${folderPath}`)
    }

    try {
      const entries = await fs.readdir(reportFolder, { withFileTypes: true })
      const reports = await Promise.all(entries
        .filter((entry) => entry.isDirectory())
        .map(async (entry) => {
          const filePath = path.join(reportFolder, entry.name, 'Accessibility Report.html')

          try {
            const stats = await fs.stat(filePath)
            return { filePath, modifiedAt: stats.mtimeMs }
          } catch (error) {
            if (error.code === 'ENOENT') return null
            throw error
          }
        }))
      const latestReport = reports
        .filter((report) => report && report.modifiedAt >= generatedAfter)
        .sort((first, second) => second.modifiedAt - first.modifiedAt)[0]

      if (latestReport) return fs.readFile(latestReport.filePath, 'utf8')
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }

    await new Promise((resolve) => setTimeout(resolve, 50))
    return pollForReport()
  }

  return pollForReport()
}

// Counts the accessibility report folders (with an HTML report) created in folderPath after generatedAfter (timestamp in ms)
const countAccessibilityReports = async ({ folderPath, generatedAfter }) => {
  const reportFolder = path.resolve(folderPath)

  try {
    const entries = await fs.readdir(reportFolder, { withFileTypes: true })
    const reports = await Promise.all(entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        try {
          const stats = await fs.stat(path.join(reportFolder, entry.name, 'Accessibility Report.html'))
          return stats.mtimeMs >= generatedAfter
        } catch (error) {
          if (error.code === 'ENOENT') return false
          throw error
        }
      }))
    return reports.filter(Boolean).length
  } catch (error) {
    if (error.code === 'ENOENT') return 0
    throw error
  }
}

module.exports = defineConfig({

  // Both configurations work (env or expose) but env will override expose
  // env: {
  //   enableAccessibilityVoice: true,
  //   generateReport: 'basic',
  // },
  // expose: {
  //   enableAccessibilityVoice: true,
  //   generateReport: 'basic',
  // },

  viewportWidth: 1920,
  viewportHeight: 1080,

  retries: {
    openMode: 1,
    runMode: 0,
  },

  watchForFileChanges: false,

  // Increase the defualt command timeout to 15 seconds because AXE analysis can spend quire some time.
  // Could be done in cypress.config.js or for each tests, specially if some AXE analysis is exceptionally slow.
  // defaultCommandTimeout: 15000,

  experimentalInteractiveRunEvents: true,

  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here

      // Add accessibility tasks from wick-a11y plugin
      addAccessibilityTasks(on);

      on('task', {
        readLatestAccessibilityReport,
        countAccessibilityReports
      })

      return config;
    },
    specPattern: 'cypress/e2e/**/*.{js,jsx,ts,tsx}',
    baseUrl: 'https://www.google.com',
  },
});
