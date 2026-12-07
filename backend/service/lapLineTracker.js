const { raceState } = require('../structs/raceState')

function getCurrentInfo() {
  function mapDrivers(race) {
    return [...race.drivers.values()]
      .sort((a, b) => a.carNumber - b.carNumber)
      .map(d => ({
        carNumber: d.carNumber,
        driverName: d.driverName,
        currentLap: d.currentLap ? d.currentLap.lapNumber : null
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
    raceState.activeRaceInfo.registerFinishLineCrossing(carNumber)
}

module.exports = {getCurrentInfo, regiserLineCrossing}
