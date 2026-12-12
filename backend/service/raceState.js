const { loadFromStorage, saveToStorage } = require('../data/storageHandler.js')
const { raceState } = require('../struct/raceState')


async function initRaceState() {
    const savedState = await loadFromStorage()

    raceState.restore(savedState)
}

async function persistRaceState() {
    await saveToStorage(raceState.toJSON())
}

module.exports = {
    initRaceState,
    persistRaceState,
}