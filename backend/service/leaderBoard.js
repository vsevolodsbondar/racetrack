const { raceState } = require('../structs/raceState')

function getLeaderboardInfo() {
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
    raceFlag: raceState.activeRace.raceFlag,
    drivers: mapDrivers(raceState.activeRace),
  } : null
  
    return {
        activeRaceInfo,
    }
}

module.exports = {getLeaderboardInfo}
