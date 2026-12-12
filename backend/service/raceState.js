const { loadFromStorage, saveToStorage } = require('../data/storageHandler.js')

let raceState = {
    passedRaces: [],
    raceQueue:[],

    activeRace: null,
    preparingRace: null 
}

async function initRaceState() {
    raceState = await loadFromStorage()
}

async function persistRaceState() {
    await saveToStorage(raceState)
}

function getRaceState() {
    return raceState
}

module.exports = {
    initRaceState,
    persistRaceState,
    getRaceState
}