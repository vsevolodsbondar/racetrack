// Logic for the Safety Official. No sockets here.
const { raceState, RACE_STATUS } = require('../structs/raceState')

function serializeRace(race) {
    if (!race) return null

    return {
        raceId: race.raceId,
        raceNumber: race.raceNumber,
        status: race.raceStatus,
        flag: race.raceFlag,
        drivers: [...race.drivers.values()]
            .sort((a, b) => a.carNumber - b.carNumber)
            .map((d) => ({ carNumber: d.carNumber, driverName: d.driverName })),
    }
}

// Everything the screens need to know about the lifecycle
function getRaceInfo() {
    const current = raceState.currentRace

    // currentRace can also be a race that reception is still editing: that one is not "live"
    const isLive = current &&
        (current.raceStatus === RACE_STATUS.RUNNING || current.raceStatus === RACE_STATUS.FINISHING)

    return {
        flag: raceState.currentFlag,                 // what the flag screens show
        currentRace: isLive ? serializeRace(current) : null,
        nextRace: serializeRace(raceState.raceQueue[0] ?? null),   // the session to brief / start
    }
}

function startRace() {
    raceState.startNextRace()
}

function setMode(mode) {
    raceState.setMode(mode)
}

function endSession() {
    raceState.endRace()
}

module.exports = { getRaceInfo, startRace, setMode, endSession }
