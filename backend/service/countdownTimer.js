const { raceState, RACE_STATUS } = require('../structs/raceState')

function isRunning() {
  const race = raceState.currentRace
  if (race != null && race.raceStatus === RACE_STATUS.RUNNING){
    return true
  }
  return false
}

function getRemaining() {
  return Math.max(0, raceState.currentRace.endsAt - Date.now())
}

module.exports = { isRunning, getRemaining }
