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