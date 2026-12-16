const { raceState } = require('../struct/raceState')

function registerDriver(carNumber, driverName) {
  if (raceState.preparingRace != null) {
    return raceState.preparingRace.addDriverToRace(carNumber, driverName)
  }

  console.log('NO CURRENT RACE')
  return('NO CURRENT RACE')
}

function deleteDriver(carNumber) {
  if (raceState.preparingRace != null) {
    raceState.preparingRace.removeDriverFromRace(carNumber)
    return `driver ${carNumber} has been removed from the current race`
  }

  console.log('NO CURRENT RACE')
  return('NO CURRENT RACE')

}

function editPlannedRace(race) {
  const raceToEdit = raceState.getEditableRaceById(race.id) 
  if (raceToEdit == null) {
    return false
  }
}

function cancelRace(raceID) {
  return raceState.cancelRace(raceID)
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

  const currRaceInfo = raceState.preparingRace ? {
    raceNumber: raceState.preparingRace.raceNumber,
    drivers: mapDrivers(raceState.preparingRace)
  } : null

  const raceQueue = raceState.raceQueue.map(race => ({
    raceNumber: race.raceNumber,
    raceStatus: race.raceStatus,
    drivers: mapDrivers(race)
  }))

  return {
    raceQueue,
    currRaceInfo
  }
}

function moveRace(raceId, direction) {
    const currentIndex = raceState.raceQueue.findIndex(
        race => race.raceId === raceId
    )

    if (currentIndex === -1) return false

    let targetIndex

    if (direction === "up") {
        targetIndex = currentIndex - 1
    } else if (direction === "down") {
        targetIndex = currentIndex + 1
    } else {
        return false
    }

    if (
        targetIndex < 0 ||
        targetIndex >= raceState.raceQueue.length
    ) {
        return false
    }

    const queue = raceState.raceQueue

    ;[queue[currentIndex], queue[targetIndex]] =
        [queue[targetIndex], queue[currentIndex]]

    return true
}

module.exports = {
  registerDriver, 
  deleteDriver, 
  registerNewRace, 
  getCurrentInfo, 
  registerCurrentRace, 
  editPlannedRace, 
  cancelRace
}
