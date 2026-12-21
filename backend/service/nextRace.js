const { raceState } = require('../struct/raceState')

function getNextRaceInfo() {
  function mapDrivers(race) {
    return [...race.drivers.values()]
      .sort((a, b) => a.carNumber - b.carNumber)
      .map(d => ({
        carNumber: d.carNumber,
        driverName: d.driverName,
      }))
  }

  const nextRaceInfo = raceState.raceQueue[0] ? {
    raceNumber: raceState.raceQueue[0].raceNumber,
    drivers: mapDrivers(raceState.raceQueue[0]),
  } : null

  const activeRaceEnded = raceState.activeRace ? false : true
  
    return {
      nextRaceInfo,
      activeRaceEnded
    }
}
module.exports = {getNextRaceInfo}
