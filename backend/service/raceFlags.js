const { raceState, RACE_FLAG_STATE } = require('../struct/raceState')

//-----
function getRaceFlag() {
    return raceState.activeRace?.raceFlag ?? RACE_FLAG_STATE.DANGER
}

module.exports = { getRaceFlag }
