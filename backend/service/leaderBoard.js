const { raceState } = require('../struct/raceState')

function getLeaderboardInfo() {
  const raceToDisplay = raceState.activeRace ?? raceState.passedRaces.at(-1) ?? null

  return {
    raceInfo: mapRaceInfo(raceToDisplay)
  }
}

function mapRaceInfo(race) {
  if (!race) return null

  return {
    raceNumber: race.raceNumber,
    raceFlag: race.raceFlag,
    drivers: [...race.drivers.values()]
      .sort((a, b) => a.carNumber - b.carNumber)
      .map(d => ({
        carNumber: d.carNumber,
        driverName: d.driverName,
        currentLap: d.currentLap ? d.currentLap : null,
        fastestLap: d.fastestLapMs,
        finishedAt: d.finishedAt
      }))
  }
}

module.exports = {getLeaderboardInfo}
