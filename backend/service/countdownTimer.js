const { raceState, RACE_STATUS } = require('../structs/raceState')

function isRunning() {
  const race = raceState.activeRace
  if (race != null && race.raceStatus === RACE_STATUS.RUNNING){
    return true
  }
  return false
}

function getRemaining() {
  return Math.max(0, raceState.activeRace.endsAt - Date.now())
}

module.exports = { isRunning, getRemaining }
