// Same values as RACE_STATUS and RACE_FLAG_STATE in backend/structs/raceState.js
const STATUS_RUNNING = "running"
const STATUS_FINISHING = "finnishing"

const FLAG_BUTTONS = [
    { flag: "safe", label: "Safe" },
    { flag: "hazard", label: "Hazard" },
    { flag: "danger", label: "Danger" },
    { flag: "finnish", label: "Finish" }
]

export function createRaceControlView() {
    const raceControlDiv = document.createElement("div")
    raceControlDiv.id = "raceControl"
    raceControlDiv.classList.add("race-control")

    const content = document.createElement("div")
    content.id = "raceControlContent"

    const errorMessage = document.createElement("p")
    errorMessage.id = "raceControlError"
    errorMessage.classList.add("error-message")

    raceControlDiv.append(content, errorMessage)
    document.body.append(raceControlDiv)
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
        const message = document.createElement("p")
        message.classList.add("rc-message")
        message.textContent = "No upcoming races"

        content.append(message)
        return
    }

    const title = document.createElement("h2")
    title.textContent = `Next race #${nextRace.raceNumber}`

    const hint = document.createElement("p")
    hint.classList.add("rc-hint")
    hint.textContent = "Brief the drivers, then start the race."

    const startButton = document.createElement("button")
    startButton.classList.add("rc-big-button", "rc-start")
    startButton.textContent = "Start race"

    startButton.addEventListener("click", () => {
        socket.emit("race_control:start_race")
    })

    content.append(title, hint, createDriversList(nextRace.drivers), startButton)
}

// Race is running: timer and four flag buttons
function renderRunningRace(content, race, socket) {
    const title = document.createElement("h2")
    title.textContent = `Race #${race.raceNumber}`

    const timer = document.createElement("p")
    timer.id = "raceTimer"
    timer.classList.add("rc-timer")
    timer.textContent = "--:--"

    const flagButtons = document.createElement("div")
    flagButtons.classList.add("rc-flags")

    for (const { flag, label } of FLAG_BUTTONS) {
        const button = document.createElement("button")
        button.classList.add("rc-flag", `rc-flag-${flag}`)

        // span: so the label can have its own background (see raceControl.css)
        const buttonLabel = document.createElement("span")
        buttonLabel.textContent = label
        button.append(buttonLabel)

        // mark the flag that is active now
        if (flag === race.raceFlag) {
            button.classList.add("rc-flag-active")
        }

        button.addEventListener("click", () => {
            socket.emit("race_control:set_flag", flag)
        })

        flagButtons.append(button)
    }

    content.append(title, timer, flagButtons)
}

// Finish mode: wait for the cars, then end the session
function renderFinishingRace(content, race, socket) {
    const title = document.createElement("h2")
    title.textContent = `Race #${race.raceNumber} finished`

    const hint = document.createElement("p")
    hint.classList.add("rc-hint")
    hint.textContent = "Wait until all cars are back in the pit lane, then end the session."

    const endButton = document.createElement("button")
    endButton.classList.add("rc-big-button", "rc-end")
    endButton.textContent = "End session"

    endButton.addEventListener("click", () => {
        socket.emit("race_control:end_session")
    })

    content.append(title, hint, endButton)
}

function createDriversList(drivers) {
    const list = document.createElement("ul")
    list.classList.add("rc-drivers")

    for (const driver of drivers) {
        const item = document.createElement("li")
        item.textContent = `Car ${driver.carNumber}: ${driver.driverName}`
        list.append(item)
    }

    return list
}

// Timer exists on the screen only while the race is running
export function renderTimer(remainingMs) {
    const timer = document.querySelector("#raceTimer")
    if (!timer) return

    const totalSeconds = Math.ceil(remainingMs / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60

    timer.textContent = `${minutes}:${String(seconds).padStart(2, "0")}`
}

export function showError(message) {
    const errorMessage = document.querySelector("#raceControlError")
    errorMessage.textContent = message
    errorMessage.classList.add("visible")

    setTimeout(() => {
        errorMessage.classList.remove("visible")
    }, 2000)
}
