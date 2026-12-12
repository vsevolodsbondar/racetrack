const fs = require('fs/promises')
const path = require('path')

const DATA_DIR = path.join(__dirname, '..', 'data')
const DATA_FILE = path.join(DATA_DIR, 'racetrack.json')

const defStruct = {
    passedRaces: [],
    raceQueue: [],
    activeRace: null,
    preparingRace: null
}

let writeQueue = Promise.resolve() // does not let to a few write operation to do it at the same time

async function loadFromStorage() {
    // should reject if directory already exists
    await fs.mkdir(DATA_DIR, { recursive: true })

    try {
        const data = await fs.readFile(DATA_DIR, "utf-8")
        return JSON.parse(data)
    } catch (error) {
        if (error.code !== 'ENOENT') { // ??
            throw error
        }

        await saveToStorage(defStruct)

        return structuredClone(defStruct)
    }
}

async function saveToStorage(data) {
    const json = JSON.stringify(data, null, 2)

    const writeOperation = writeQueue.then(async () => {
        const tmpFile = `${DATA_FILE.tmp}`

        await fs.mkdir(DATA_DIR, { recursive: true })
        await fs.writeFile(tmpFile, json, 'utf8')
        await fs.rename(tmpFile, DATA_FILE)
    })

    writeQueue = writeOperation.catch(error => {
        console.error('Failed to save racetrack data:', error)
    })

    return operation
}

module.exports = {loadFromStorage, saveToStorage}