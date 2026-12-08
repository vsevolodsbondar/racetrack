const { raceState, RACE_STATUS, RACE_FLAG_STATE } = require('../structs/raceState')

// Turns a Race object into plain data that can be sent through the socket
function mapDrivers(race) {
    return [...race.drivers.values()]
        .sort((a, b) => a.carNumber - b.carNumber)
        .map(driver => ({
            carNumber: driver.carNumber,
            driverName: driver.driverName
        }))
}

// Everything the Safety Official needs to see on the screen
function getRaceControlInfo() {
    const activeRace = raceState.activeRace
    const nextRace = raceState.raceQueue[0] ?? null

    return {
        activeRace: activeRace ? {
            raceNumber: activeRace.raceNumber,
            raceStatus: activeRace.raceStatus,
            raceFlag: activeRace.raceFlag,
            drivers: mapDrivers(activeRace)
        } : null,
        nextRace: nextRace ? {
            raceNumber: nextRace.raceNumber,
            drivers: mapDrivers(nextRace)
        } : null
    }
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

// "End session" button: all cars are back in the pit lane.
// We do not use raceState.endRace() here, because it waits for every car
// to cross the lap line and starts the next race at once.
// By the task, the Safety Official decides when the session ends,
// and starts the next race only after briefing the drivers.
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
