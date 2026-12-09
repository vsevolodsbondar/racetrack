const { raceState, RACE_STATUS, RACE_FLAG_STATE } = require('../structs/raceState')

// Turns a Race object into plain data that can be sent through the socket
function mapDrivers(race) {
    const drivers = []

    // take only the car number and the name of every driver
    for (const driver of race.drivers.values()) {
        drivers.push({
            carNumber: driver.carNumber,
            driverName: driver.driverName
        })
    }

    // sort by car number: 1, 2, 3...
    drivers.sort((a, b) => a.carNumber - b.carNumber)

    return drivers
}

// Everything the Safety Official needs to see on the screen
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

// "Start race" button: takes the first race from the queue and starts it
function startRace() {
    const race = raceState.startNextRace() // throws if another race is active

    if (!race) {
        throw new Error('There are no races in the queue.')
    }

    race.changeFlag(RACE_FLAG_STATE.SAFE)
}

// Race goes to Finish mode: by the Finish button or when the timer reaches 0
function finishRace() {
    raceState.initiateRaceEnd() // RUNNING -> FINISHING, throws if race is not running
    raceState.activeRace.changeFlag(RACE_FLAG_STATE.FINNISH)
}

// One of the four flag buttons
function setFlag(flag) {
    const race = raceState.activeRace

    if (!race || race.raceStatus !== RACE_STATUS.RUNNING) {
        throw new Error('Flags can only be changed while the race is running.')
    }

    if (flag === RACE_FLAG_STATE.FINNISH) {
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

    race.changeRaceStatus(RACE_STATUS.ENDED)
    race.changeFlag(RACE_FLAG_STATE.DANGER)

    raceState.passedRaces.push(race)
    raceState.activeRace = null
}

module.exports = { getRaceControlInfo, startRace, setFlag, finishRace, endSession }
