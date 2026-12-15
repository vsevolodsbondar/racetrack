const { raceState, RACE_STATUS, RACE_FLAG_STATE } = require('../struct/raceState')

// uwrap race object to send it through WS
function mapDrivers(race) {
    const drivers = []

    // take only car number and every driver name
    for (const driver of race.drivers.values()) {
        drivers.push({
            carNumber: driver.carNumber,
            driverName: driver.driverName,
            onTrack: driver.currentLap !== null // started lap and did not finished it yet
        })
    }

    // sort by car number 1, 2, 3...
    drivers.sort((a, b) => a.carNumber - b.carNumber)

    return drivers
}

// Everything safety official needs to see on the screen
function getRaceControlInfo() {
    const info = {
        activeRace: null, // race on the track now
        nextRace: null    // first race in the queue
    }

    if (raceState.activeRace) {
        const race = raceState.activeRace

        info.activeRace = {
            raceNumber: race.raceNumber,
            raceStatus: race.raceStatus,
            raceFlag: race.raceFlag,
            drivers: mapDrivers(race)
        }
    }

    if (raceState.raceQueue.length > 0) {
        const race = raceState.raceQueue[0]

        info.nextRace = {
            raceNumber: race.raceNumber,
            drivers: mapDrivers(race)
        }
    }

    return info
}

// START RACE button. starts the first race from queue
function startRace() {
    const race = raceState.startNextRace() // throws if another race is active

    if (!race) {
        throw new Error('There are no races in the queue.')
    }

    race.changeFlag(RACE_FLAG_STATE.SAFE)
}

// finish mode gets activated by BUTTON or timer being ZERO
function finishRace() {
    raceState.initiateRaceEnd() // RUNNING -> FINISHING. throws if race is not running
    raceState.activeRace.changeFlag(RACE_FLAG_STATE.FINISH)
}

// One of four flag buttons
function setFlag(flag) {
    const race = raceState.activeRace

    if (!race || race.raceStatus !== RACE_STATUS.RUNNING) {
        throw new Error('Flags can only be changed while the race is running.')
    }

    if (flag === RACE_FLAG_STATE.FINISH) {
        finishRace()
        return
    }

    race.changeFlag(flag) // throws if the flag is unknown
}

function endSession() {
    const race = raceState.activeRace

    if (!race || race.raceStatus !== RACE_STATUS.FINISHING) {
        throw new Error('The session can only be ended after the race is finished.')
    }

    // EVERY car must cross the line one last time and return to pit lane
    for (const driver of race.drivers.values()) {
        if (driver.currentLap !== null) {
            throw new Error('Not all cars have returned to the pit lane yet.')
        }
    }

    race.changeRaceStatus(RACE_STATUS.ENDED)
    race.changeFlag(RACE_FLAG_STATE.DANGER)

    raceState.passedRaces.push(race)
    raceState.activeRace = null
}

module.exports = { getRaceControlInfo, startRace, setFlag, finishRace, endSession }
