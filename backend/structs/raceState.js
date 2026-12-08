const config = require('../config')
const { v4: uuidv4 } = require('uuid')

const RACE_STATUS = Object.freeze({
    NOT_STARTED: "not started", // Race announced
    CANCELLED: "cancelled", // Was created but cancelled
    RUNNING: "running", //Timer is going, laps are counted
    FINISHING: "finnishing", //Finish mode, cars are returning, laps are still counted
    ENDED: "ended" // Safety Official ended the session, laps are not counted
})

const RACE_FLAG_STATE = Object.freeze({
    SAFE: "safe",
    HAZARD: "hazard",
    DANGER: "danger",
    FINNISH: "finnish"
})

class RaceState {
    passedRaces = [] // array of RaceSession obj
    raceQueue = []

    activeRace  = null // active Race obj
  preparingRace = null // Race obj that is used in frontDesk to initiate a race

  get currentFlag() {
    if (!this.currentRace || !this.currentRace.raceFlag) {
      return RACE_FLAG_STATE.DANGER;
    }

    return this.currentRace.raceFlag;
  }

    initiateNewRace() {
        if (this.preparingRace) {
            return this.preparingRace
        }

        const raceNumb = this.passedRaces.length + this.raceQueue.length + (this.activeRace ? 1 : 0) + 1

        this.preparingRace = new Race(raceNumb)

        return this.preparingRace
    }

    registerRace() {
           // does not push ONGOING race into queue
           if (!this.currentRace || this.currentRace.raceStatus !== RACE_STATUS.NOT_STARTED) {
               return false
           }

           const validRequest = this.currentRace.drivers.size >= 2
           if (!validRequest) {
               return false
           }

           this.raceQueue.push(this.currentRace)
           this.currentRace = null

           return true
  }

  // to changes mode
  setMode(mode) {
      if (!this.currentRace) throw new Error("No active race.")

      // mode FINISH -> init race end
      if (mode === RACE_FLAG_STATE.FINNISH) return this.initiateRaceEnd()

      this.currentRace.changeFlag(mode)
  }


    // taking the first race from the queue and making it current
    startNextRace() {
        if (this.activeRace) {
            throw new Error("Another race is already active.")
        }

        const nextRace = this.raceQueue.shift()

        if (!nextRace) return null

        this.activeRace = nextRace
        nextRace.startRace()

        return this.activeRace
    }

    initiateRaceEnd() {
        if (!this.activeRace) throw new Error("No active race.")

        if (this.activeRace.raceStatus !== RACE_STATUS.RUNNING) {
            throw new Error("Race must be running to initiate race end.")
        }

        this.activeRace.changeRaceStatus(RACE_STATUS.FINISHING)
    }

    // finnishing current race and starting next one
    endRace() {
        if (!this.activeRace) throw new Error("No Race or Race has ended.")

        if (this.activeRace.raceStatus != RACE_STATUS.FINISHING) return false

        for (const driver of this.activeRace.drivers.values()) {
            // if driver never crossed starting line
            if (driver.currentLap !== null) {
                return false
            }
        }

        // all drivers have finished or never started
        this.activeRace.changeRaceStatus(RACE_STATUS.ENDED)

        this.passedRaces.push(this.activeRace)

        this.activeRace = null

        this.startNextRace()

        return true
  }


    cancelRace(raceId) {
        if (this.preparingRace?.raceId === raceId) {
            return this.endNotStartedRace()
        }

        const raceIdx = this.raceQueue.findIndex(
            race => race.raceId === raceId
        )

        if (raceIdx === -1) return false
        const race = this.raceQueue[raceIdx]

        race.changeRaceStatus(RACE_STATUS.CANCELLED)
        this.raceQueue.splice(raceIdx, 1)
        this.passedRaces.push(race)

        return true
    }

    endNotStartedRace() {
        if (!this.preparingRace) {
            return false
        }

        if (this.preparingRace.raceStatus != RACE_STATUS.NOT_STARTED) {
            return false
        }

        this.preparingRace.changeRaceStatus(RACE_STATUS.CANCELLED)
        this.passedRaces.push(this.preparingRace)

        this.preparingRace = null

        return true
    }

    getEditableRaceById(raceId) {
        if (this.preparingRace?.raceId === raceId) {
            return this.preparingRace
        }

        return this.raceQueue.find(
            race => race.raceId === raceId
        ) ?? null
    }

    addDriverToRace(raceId, carNumber, driverName) {
        const race = this.getEditableRaceById(raceId)

        if (!race) return false

        return race.addDriverToRace(carNumber, driverName)
    }

    removeDriverFromRace(raceId, carNumber) {
        const race = this.getEditableRaceById(raceId)

        if (!race) return false

        return race.removeDriverFromRace(carNumber)
    }
}

class Race {
    raceNumber
    raceId // uuid
    raceStatus // RaceStatus "enum"
    raceFlag // RaceFlagSate "enum"
    endsAt // server time (ms) when the timer ends
    drivers // map with drivers

    constructor(raceNumber) {
        this.raceNumber = raceNumber
        this.raceId = uuidv4()
        this.drivers = new Map()
        this.raceStatus = RACE_STATUS.NOT_STARTED
        this.raceFlag = RACE_FLAG_STATE.DANGER
        this.endsAt = null
    }

    addDriverToRace(carNumber, driverName) {
        if (this.raceStatus != RACE_STATUS.NOT_STARTED) {
            return false
        }

        const currDrivers = this.drivers.size
        if (currDrivers >= 8) return false
        if (this.drivers.has(carNumber)) return false
        if (isNaN(carNumber) || carNumber < 1 || carNumber > 8) return false
        if (driverName.trim().length < 2) return false

        const driver = new Driver(carNumber, driverName)
        this.drivers.set(carNumber, driver)

        return true
    }

    removeDriverFromRace(carNumber) {
        if (this.raceStatus != RACE_STATUS.NOT_STARTED) {
            return false
        }

        return this.drivers.delete(carNumber)
    }

    startRace() {
        if (this.raceStatus !== RACE_STATUS.NOT_STARTED) throw new Error("Race can only be started once.")
        if (this.drivers.size === 0) throw new Error("Race should have from 1 up to 8 drivers.")

        this.changeRaceStatus(RACE_STATUS.RUNNING)
        this.endsAt = Date.now() + config.RACE_DURATION
    }

    registerFinishLineCrossing(carNumber, crossedAt = Date.now()) {
        if (this.raceStatus !== RACE_STATUS.RUNNING && this.raceStatus !== RACE_STATUS.FINISHING) {
            return null
        }

        const driver = this.drivers.get(carNumber)

        if (!driver) {
            throw new Error("Driver not found")
        }

        if (this.raceStatus === RACE_STATUS.FINISHING) {
            return driver.finishRace(crossedAt)
        }

        return driver.registerFinishLineCrossing(crossedAt)
    }

    changeFlag(flag) {
        if (this.raceStatus === RACE_STATUS.FINISHING || this.raceStatus === RACE_STATUS.ENDED) {
            throw new Error("Finish mode can not be changed")
        }
        if (this.raceStatus !== RACE_STATUS.RUNNING) {
            throw new Error("Race has not started yet")
        }
        const allowed = [RACE_FLAG_STATE.SAFE, RACE_FLAG_STATE.HAZARD, RACE_FLAG_STATE.DANGER]
        if (!allowed.includes(flag)) {
            throw new Error("Invalid race mode")
        }

        this.raceFlag = flag
    }

    changeRaceStatus(newStatus) {
        const allowedTransitions = {
            [RACE_STATUS.NOT_STARTED]: [
                RACE_STATUS.RUNNING,
                RACE_STATUS.CANCELLED
            ],
            [RACE_STATUS.RUNNING]: [RACE_STATUS.FINISHING],
            [RACE_STATUS.FINISHING]: [RACE_STATUS.ENDED],
            [RACE_STATUS.ENDED]: [],
            [RACE_STATUS.CANCELLED]: [],
        }

        const allowed = allowedTransitions[this.raceStatus]

        if (!allowed.includes(newStatus)) {
            throw new Error(`Invalid transition: ${this.raceStatus} → ${newStatus}`)
        }

        this.raceStatus = newStatus
    }
}

class Driver {
    completedLaps = [] // representing all completed laps by the driver. stores Lap entities.
    currentLap = null   // represents current Lap of the driver
    finishedAt = null // represents the time when driver ended the race
    carNumber
    driverName

    constructor(carNumber, driverName) {
        this.carNumber = carNumber
        this.driverName = driverName
    }

    // used when race is not in FINISHING mode
    registerFinishLineCrossing(crossedAt) {
        if (this.finishedAt !== null) return null // can't register if race was finnished by driver

        // First crossing: start lap 1
        if (this.currentLap === null) {
            this.currentLap = new Lap(1, crossedAt)
            return null
        }

        // Complete current lap
        this.currentLap.finishLap(crossedAt)

        // Adding lap to completedLaps
        const completedLap = this.currentLap
        this.completedLaps.push(completedLap)

        // Start next lap
        this.currentLap = new Lap(
            completedLap.lapNumber + 1,
            crossedAt
        )

        return completedLap
    }

    // used when race is in FINNISHING mode
    finishRace(crossedAt = Date.now()) {
        if (this.finishedAt !== null) return null
        if (this.currentLap === null) return null

        this.currentLap.finishLap(crossedAt)

        const completedLap = this.currentLap
        this.completedLaps.push(completedLap)

        this.currentLap = null
        this.finishedAt = crossedAt

        return completedLap
    }

    get fastestLapMs() {
        if (this.completedLaps.length === 0) return null

        return Math.min(...this.completedLaps.map(lap => lap.durationMs))
    }
}

class Lap {
    lapNumber // represents number of the Lap instance
    startedAt // represents when this Lap started
    crossedAt // represents when lap was finnished
    durationMs // represents duration of the lap run

    constructor(lapNumber, startedAt) {
        this.lapNumber = lapNumber
        this.startedAt = startedAt
        this.crossedAt = null
        this.durationMs = null
    }

    finishLap(crossedAt) {
        if (this.crossedAt !== null) {
            throw new Error("Lap already finished")
        }

        this.crossedAt = crossedAt
        this.durationMs = crossedAt - this.startedAt
    }
}


const raceState = new RaceState()

module.exports = {
    raceState,
    RaceState,
    Race,
    Driver,
    Lap,
    RACE_STATUS,
    RACE_FLAG_STATE
}
