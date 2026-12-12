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
        const content = await fs.readFile(DATA_FILE, "utf-8")

        // if file is empty
        if (!content.trim()) {
            await saveToStorage(defStruct)
            return structuredClone(defStruct)
        }

        const parsed = JSON.parse(content)
        
        return validateData(parsed)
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
        const tmpFile = `${DATA_FILE}.tmp`

        await fs.mkdir(DATA_DIR, { recursive: true })
        await fs.writeFile(tmpFile, json, 'utf8')
        await fs.rename(tmpFile, DATA_FILE)
    })

    writeQueue = writeOperation.catch(error => {
        console.error('Failed to save racetrack data:', error)
    })

    return writeOperation
}

function validateData(data) {
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('Invalid storage format: expected an object')
    }

    const errors = []

    if (!Array.isArray(data.passedRaces)) {
        errors.push('passedRaces must be an array')
    }

    if (!Array.isArray(data.raceQueue)) {
        errors.push('raceQueue must be an array')
    }

    if (data.activeRace !== null && (typeof data.activeRace !== 'object' || Array.isArray(data.activeRace))) {
        errors.push('activeRace must be an object or null')
    }

    if (data.preparingRace !== null && (typeof data.preparingRace !== 'object' || Array.isArray(data.preparingRace))) {
        errors.push('preparingRace must be an object or null')
    }

    if (errors.length > 0) {
        throw new Error(`Invalid storage data:\n${errors.join('\n')}`)
    }

    return data
}

module.exports = {loadFromStorage, saveToStorage}