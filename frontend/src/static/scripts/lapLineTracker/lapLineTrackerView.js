const crossingStates = new Map()

let renderedRaceNumber = null

const SUCCESS_FEEDBACK_MS = 900
const ERROR_FEEDBACK_MS = 1800
const ACK_TIMEOUT_MS = 3000

export function createTrackerView() {
    const lapLineTrackersDiv = document.createElement("div")
    lapLineTrackersDiv.id = "lapLineTrackersDiv"
    lapLineTrackersDiv.classList.add("lapLineTracker")

    const dashboard = document.createElement("div")
    dashboard.classList.add("lap-line-dashboard")

    const currRaceInfoTracker = document.createElement("section")
    currRaceInfoTracker.classList.add("currRaceInfoTracker")

    const lapLineRegButtons = document.createElement("section")
    lapLineRegButtons.classList.add("lapLineRegButtons")

    dashboard.append(currRaceInfoTracker, lapLineRegButtons)
    lapLineTrackersDiv.append(dashboard)
    document.body.append(lapLineTrackersDiv)

    return lapLineTrackersDiv
}

export function renderActiveRaceInfo(activeRaceInfo) {
    const infoWindow = document.querySelector(".currRaceInfoTracker")
    infoWindow.replaceChildren()

    if (!activeRaceInfo) {
        const emptyMessage = document.createElement("p")
        emptyMessage.textContent = "No active race."
        infoWindow.append(emptyMessage)
        return
    }

    const title = document.createElement("h2")
    title.textContent = `Race #${activeRaceInfo.raceNumber}`

    const subtitle = document.createElement("p")
    subtitle.classList.add("panel-subtitle")
    subtitle.textContent = "Drivers on track"

    const list = document.createElement("ul")

    for (const driver of activeRaceInfo.drivers) {
        const li = document.createElement("li")

        const carNumber = document.createElement("span")
        carNumber.classList.add("car-number")
        carNumber.textContent = `#${driver.carNumber}`

        const driverName = document.createElement("span")
        driverName.textContent = driver.driverName

        li.append(carNumber, driverName)
        list.append(li)
    }

    infoWindow.append(title, subtitle, list)
}

export function renderRegisterLineCrossBlock(socket, activeRaceInfo) {
    const buttonsBlock = document.querySelector(".lapLineRegButtons")
    buttonsBlock.replaceChildren()

    if (!activeRaceInfo) {
        crossingStates.clear()
        renderedRaceNumber = null

        const emptyMessage = document.createElement("p")
        emptyMessage.textContent = "Waiting for the next race..."
        buttonsBlock.append(emptyMessage)

        return
    }

    // Reset temporary states when a new race starts
    if (renderedRaceNumber !== activeRaceInfo.raceNumber) {
        crossingStates.clear()
        renderedRaceNumber = activeRaceInfo.raceNumber
    }

    const title = document.createElement("h2")
    title.textContent = "Register line crossing"

    const subtitle = document.createElement("p")
    subtitle.classList.add("panel-subtitle")
    subtitle.textContent = "Press when a car crosses the finish line."

    buttonsBlock.append(title, subtitle)

    for (const driver of activeRaceInfo.drivers) {
        const driverRow = createDriverRow(
            socket,
            driver,
            activeRaceInfo.raceNumber
        )

        buttonsBlock.append(driverRow)
    }
}


function createDriverRow(socket, driver, raceNumber) {
    const driverRow = document.createElement("div")
    driverRow.classList.add("line-cross-driver")

    driverRow.dataset.carNumber = driver.carNumber
    driverRow.dataset.raceNumber = raceNumber

    const driverIdent = document.createElement("div")
    driverIdent.classList.add("driver-ident")

    const carNumber = document.createElement("span")
    carNumber.classList.add("car-number-badge")
    carNumber.textContent = `#${driver.carNumber}`

    const driverName = document.createElement("span")
    driverName.classList.add("driver-name")
    driverName.textContent = driver.driverName

    const button = document.createElement("button")
    button.type = "button"
    button.classList.add("line-cross-button")

    const status = document.createElement("p")
    status.classList.add("crossing-status")
    status.setAttribute("aria-live", "polite")

    driverIdent.append(carNumber, driverName)
    driverRow.append(driverIdent, button, status)

    const key = `${raceNumber}:${driver.carNumber}`

    applyCrossingState(
        driverRow,
        driver,
        crossingStates.get(key)
    )

    button.addEventListener("click", () => {
        if (driver.finishedAt != null) return

        const currentState = crossingStates.get(key)

        if (
            currentState?.status === "pending" ||
            currentState?.status === "success" ||
            currentState?.status === "finished"
        ) {
            return
        }

        if (!socket.connected) {
            showCrossingError(
                key,
                raceNumber,
                driver,
                "Connection lost. Try again."
            )
            return
        }

        const pendingState = { status: "pending" }

        crossingStates.set(key, pendingState)

        updateVisibleDriverRow(
            raceNumber,
            driver,
            pendingState
        )

        socket.timeout(ACK_TIMEOUT_MS).emit(
            "lap_line_tracker:line_crossed",
            { carNumber: driver.carNumber },
            (timeoutError, response) => {

                // Ignore stale responses
                if (crossingStates.get(key) !== pendingState) return

                if (timeoutError) {
                    showCrossingError(
                        key,
                        raceNumber,
                        driver,
                        "Server did not respond."
                    )
                    return
                }

                if (!response?.ok) {
                    showCrossingError(
                        key,
                        raceNumber,
                        driver,
                        response?.message ?? "Crossing rejected."
                    )
                    return
                }

                if (response.finished) {
                    const finishedState = { status: "finished" }

                    crossingStates.set(key, finishedState)

                    updateVisibleDriverRow(
                        raceNumber,
                        driver,
                        finishedState
                    )

                    return
                }

                const successState = { status: "success" }

                crossingStates.set(key, successState)

                updateVisibleDriverRow(
                    raceNumber,
                    driver,
                    successState
                )

                // Re-enable button after success feedback
                setTimeout(() => {
                    if (crossingStates.get(key) !== successState) return

                    crossingStates.delete(key)

                    updateVisibleDriverRow(
                        raceNumber,
                        driver,
                        null
                    )
                }, SUCCESS_FEEDBACK_MS)
            }
        )
    })

    return driverRow
}


function applyCrossingState(row, driver, state) {
    const button = row.querySelector("button")
    const status = row.querySelector(".crossing-status")

    row.classList.remove(
        "is-pending",
        "is-success",
        "is-error",
        "is-finished"
    )

    // Finished driver always has priority
    if (driver.finishedAt != null || state?.status === "finished") {
        row.classList.add("is-finished")
        button.disabled = true
        button.textContent = "FINISHED"
        status.textContent = "Race completed"
        return
    }

    switch (state?.status) {
        case "pending":
            row.classList.add("is-pending")
            button.disabled = true
            button.textContent = "REGISTERING..."
            status.textContent = "Waiting for server confirmation..."
            break

        case "success":
            row.classList.add("is-success")
            button.disabled = true
            button.textContent = "✓ CROSSING REGISTERED"
            status.textContent = "Waiting for next crossing."
            break

        case "error":
            row.classList.add("is-error")
            button.disabled = false
            button.textContent = "TRY AGAIN"
            status.textContent = state.message
            break

        default:
            button.disabled = false
            button.textContent = "REGISTER CROSSING"
            status.textContent = ""
    }
}

function updateVisibleDriverRow(raceNumber, driver, state) {
    const row = document.querySelector(
        `.line-cross-driver[data-race-number="${raceNumber}"][data-car-number="${driver.carNumber}"]`
    )

    if (!row) return

    applyCrossingState(row, driver, state)
}

function showCrossingError(key, raceNumber, driver, message) {
    const errorState = {
        status: "error",
        message
    }

    crossingStates.set(key, errorState)

    updateVisibleDriverRow(
        raceNumber,
        driver,
        errorState
    )

    setTimeout(() => {
        if (crossingStates.get(key) !== errorState) return

        crossingStates.delete(key)

        updateVisibleDriverRow(
            raceNumber,
            driver,
            null
        )
    }, ERROR_FEEDBACK_MS)
}
