const { raceState } = require('../structs/raceState')

function registerDriver(carNumber, driverName) {
  if (raceState.currentRace != null) {
    raceState.currentRace.addDriverToRace(carNumber, driverName)
    return `driver ${driverName} added under number ${carNumber}`
  }

  console.log('NO CURRENT RACE')
  return('NO CURRENT RACE')
}

function deleteDriver(carNumber) {
  if (raceState.currentRace != null) {
    raceState.currentRace.removeDriverFromRace(carNumber)
    return `driver ${carNumber} has been removed from the current race`
  }

  console.log('NO CURRENT RACE')
  return('NO CURRENT RACE')

}

function registerCurrentRace() {
  return raceState.registerRace() 
}

function registerNewRace() {
  const race = raceState.initiateNewRace()

  return race
}

function getCurrentInfo() {
  const currRaceInfo = raceState.currentRace ? {
    raceNumber: raceState.currentRace.raceNumber,
    drivers: [...raceState.currentRace.drivers.values()]
      .sort((a, b) => a.carNumber - b.carNumber)
      .map((d) => ({ carNumber: d.carNumber, driverName: d.driverName }))
  } : null

  return {
    scheduledRaces: {
      raceQueue: raceState.raceQueue
    },
    currRaceInfo
  }
}

module.exports = {registerDriver, deleteDriver, registerNewRace, getCurrentInfo, registerCurrentRace}
