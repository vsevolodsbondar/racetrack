const {
    raceState,
    RACE_STATUS
} = require('../structs/raceState')


function getActiveRaceInfo() {
    const race = raceState.activeRace

    if (!race) return null

    return {
      raceNumber: race.raceNumber,
      raceStatus: race.raceStatus,
      drivers: [...race.drivers.values()]
        .sort((a, b) => a.carNumber - b.carNumber)
        .map(driver => ({
          carNumber: driver.carNumber,
          driverName: driver.driverName,
          currentLap: driver.currentLap?.lapNumber ?? null,
          finishedAt: driver.finishedAt
        }))
    }
}

function registerLineCrossing(carNumber) {
    const race = raceState.activeRace

    if (!race) {
        return {
            ok: false,
            message: 'No active race.'
        }
    }

    if (!Number.isInteger(carNumber)) {
        return {
            ok: false,
            message: 'Invalid car number.'
        }
    }

    const driver = race.drivers.get(carNumber)

    if (!driver) {
        return {
            ok: false,
            message: 'Driver not found.'
        }
    }

    if (race.raceStatus !== RACE_STATUS.RUNNING && race.raceStatus !== RACE_STATUS.FINISHING) {
        return {
            ok: false,
            message: 'Not accepting crossings.'
        }
    }

    if (driver.finishedAt !== null) {
        return {
            ok: false,
            message: 'Driver has already finished.'
        }
    }

    // During FINISHING, a driver must have an active lap to finish.
    if (race.raceStatus === RACE_STATUS.FINISHING && driver.currentLap === null) {
        return {
            ok: false,
            message: 'Driver has no active lap to finish.'
        }
    }

    const completedLap = race.registerFinishLineCrossing(carNumber)

    return {
      ok: true,
      finished: driver.finishedAt !== null,
      completedLap: completedLap
        ? {
            lapNumber: completedLap.lapNumber,
            durationMs: completedLap.durationMs
        }
        : null
    }
}

module.exports = {
    getActiveRaceInfo,
    registerLineCrossing
}