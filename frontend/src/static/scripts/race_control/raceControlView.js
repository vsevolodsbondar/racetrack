// Same values as RACE_STATUS and RACE_FLAG_STATE in backend/structs/raceState.js
const STATUS_RUNNING = "running"
const STATUS_FINISHING = "finishing"

let lastTimerText = ""

const FLAG_BUTTONS = [
    { flag: "safe", label: "Safe" },
    { flag: "hazard", label: "Hazard" },
    { flag: "danger", label: "Danger" },
    { flag: "finish", label: "Finish" }
]

export function createRaceControlView() {
    const content = document.createElement("div")
    content.id = "raceControlContent"

    const errorMessage = document.createElement("p")
    errorMessage.id = "raceControlError"

    document.body.append(content, errorMessage)
}

// Chooses what to show depending on the race state
export function renderRaceControl(info, socket) {
    const content = document.querySelector("#raceControlContent")
    content.replaceChildren()

    const race = info.activeRace

    if (!race) {
        renderNextRace(content, info.nextRace, socket)
    } else if (race.raceStatus === STATUS_RUNNING) {
        renderRunningRace(content, race, socket)
    } else if (race.raceStatus === STATUS_FINISHING) {
        renderFinishingRace(content, race, socket)
    }
}

// No race on the track: show who to brief and the Start button
function renderNextRace(content, nextRace, socket) {
    if (!nextRace) {
        content.textContent = "No upcoming races"
        return
    }

    const title = document.createElement("h2")
    title.textContent = `Next race: #${nextRace.raceNumber}`

    const driversSection = document.createElement("section")
    driversSection.classList.add("next-race-drivers")

    const driversTitle = document.createElement("h3")
    driversTitle.textContent = "Registered drivers"

    const driversList = document.createElement("ul")
    driversList.classList.add("next-race-drivers-list")

    for (const driver of nextRace.drivers) {
        const item = document.createElement("li")

        const carNumber = document.createElement("span")
        carNumber.classList.add("car-number")
        carNumber.textContent = `#${driver.carNumber}`

        const driverName = document.createElement("span")
        driverName.classList.add("driver-name")
        driverName.textContent = driver.driverName

        item.append(carNumber, driverName)
        driversList.append(item)
    }

    driversSection.append(driversTitle, driversList)

    const startButton = document.createElement("button")
    startButton.classList.add("start-race-button")
    startButton.textContent = "Start race"

    startButton.addEventListener("click", () => {
        socket.emit("race_control:start_race")
    })

    content.append(title, driversSection, startButton)
}

// if race is running show buttons for flags, current flag and timer
function renderRunningRace(content, race, socket) {
    const title = document.createElement("h2")
    title.textContent = `Race #${race.raceNumber}`

    const timer = document.createElement("p")
    timer.id = "raceTimer"
    timer.classList.add("countdown")
    timer.textContent = lastTimerText

    const flagStatus = document.createElement("div")
    flagStatus.classList.add("flagStatus")

    const flagBlock = document.createElement("div")
    flagBlock.classList.add("current-flag")

    const flag = document.createElement("div")
    flag.classList.add(
        "flag_style",
        flagsMap.get(race.raceFlag)
    )

    flagBlock.append(flag)
    flagStatus.append(flagBlock)

    content.append(title, timer, flagStatus)

    for (const { flag, label } of FLAG_BUTTONS) {
        const button = document.createElement("button")

        button.classList.add("flag-button", `flag-${flag}`)
        button.textContent = label

        button.addEventListener("click", () => {
            socket.emit("race_control:set_flag", flag)
        })

        content.append(button)
    }
}

// Finish mode (wait for everyone to finish AND THEN END SESSION)
function renderFinishingRace(content, race, socket) {
    const title = document.createElement("h2")
    title.textContent = `Race #${race.raceNumber} finished`
    content.append(title)

    // cars that did not YET crossed the lap line for the last time
    const carsOnTrack = []
    for (const driver of race.drivers) {
        if (driver.onTrack) {
            carsOnTrack.push(driver.carNumber)
        }
    }

    if (carsOnTrack.length > 0) {
        const waiting = document.createElement("p")
        waiting.textContent = `Waiting for cars to return: ${carsOnTrack.join(", ")}`
        content.append(waiting)
        return
    }

    const endButton = document.createElement("button")
    endButton.textContent = "End session"
    endButton.addEventListener("click", () => {
        socket.emit("race_control:end_session")
    })

    content.append(endButton)
}

// timer ONLY shows if the race is RUNNING
export function renderTimer(remainingMs) {
    const totalSeconds = Math.ceil(remainingMs / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60

    lastTimerText = `${minutes}:${String(seconds).padStart(2, "0")}`

    const timer = document.querySelector("#raceTimer")
    if (timer) timer.textContent = lastTimerText
}

export function showError(message) {
    const errorMessage = document.querySelector("#raceControlError")
    errorMessage.textContent = message

    setTimeout(() => {
        errorMessage.textContent = ""
    }, 2000)
}

const flagsMap = new Map([
    ["safe", "flag-safe"],
    ["danger", "flag-danger"],
    ["hazard", "flag-hazard"],
    ["finish", "flag-finish"]
])