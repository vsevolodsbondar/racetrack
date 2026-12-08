const { raceState } = require('../structs/raceState')

function getActiveRaceInfo() {
  function mapDrivers(race) {
    return [...race.drivers.values()]
      .sort((a, b) => a.carNumber - b.carNumber)
      .map(d => ({
        carNumber: d.carNumber,
        driverName: d.driverName,
        currentLap: d.currentLap ? d.currentLap : null,
        fastestLap: d.fastestLapMs,
        finishedAt: d.finishedAt
      }))
  }

  const activeRaceInfo = raceState.activeRace ? {
    raceNumber: raceState.activeRace.raceNumber,
    drivers: mapDrivers(raceState.activeRace)
  } : null
  
    return {
        activeRaceInfo,
    }
}

function regiserLineCrossing(carNumber) {
    raceState.activeRace.registerFinishLineCrossing(carNumber)
}

module.exports = {getActiveRaceInfo, regiserLineCrossing}
