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
  function mapDrivers(race) {
    return [...race.drivers.values()]
      .sort((a, b) => a.carNumber - b.carNumber)
      .map(d => ({
        carNumber: d.carNumber,
        driverName: d.driverName
      }))
  }

  const currRaceInfo = raceState.currentRace ? {
    raceNumber: raceState.currentRace.raceNumber,
    drivers: mapDrivers(raceState.currentRace)
  } : null

  const raceQueue = raceState.raceQueue.map(race => ({
    raceNumber: race.raceNumber,
    raceStatus: race.raceStatus,
    drivers: mapDrivers(race)
  }))

  const passedRaces = raceState.passedRaces.map(race => ({
    raceNumber: race.raceNumber,
    raceStatus: race.raceStatus,
    drivers: mapDrivers(race)
  }))
  

  return {
    raceQueue,
    currRaceInfo,
    passedRaces
  }
}

module.exports = {registerDriver, deleteDriver, registerNewRace, getCurrentInfo, registerCurrentRace}
