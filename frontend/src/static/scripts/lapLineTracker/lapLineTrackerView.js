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

    const formErrMsg = document.createElement("p")
    formErrMsg.id = "formErrMsg"
    formErrMsg.classList.add("error-message")

    lapLineRegButtons.append(formErrMsg)
    dashboard.append(currRaceInfoTracker, lapLineRegButtons)
    lapLineTrackersDiv.append(dashboard)
    document.body.append(lapLineTrackersDiv)

    return lapLineTrackersDiv
}

export function renderActiveRaceInfo(activeRaceInfo) {
    const infoWindow = document.querySelector(".currRaceInfoTracker")
    infoWindow.replaceChildren()

    if (!activeRaceInfo) return

    const title = document.createElement("h2")
    title.textContent = `Race #${activeRaceInfo.raceNumber} is going!`
    infoWindow.append(title)

    const list = document.createElement("ul")
    list.textContent = "Drivers:"

    for (const d of activeRaceInfo.drivers) {
        const li = document.createElement("li")
        li.textContent = `Car ${d.carNumber}: ${d.driverName}`
        list.append(li)
    }

    infoWindow.append(list)
}

export function renderRegisterLineCrossBlock(socket, activeRaceInfo) {
    const buttonsBlock = document.querySelector(".lapLineRegButtons")
    buttonsBlock.replaceChildren()

    if (!activeRaceInfo) return 
    
    const title = document.createElement("h2")
    title.textContent = "Register line crossing"
    buttonsBlock.append(title)

    if (!activeRaceInfo) return

    for (const driver of activeRaceInfo.drivers) {
        const driverRow = createDriverRow(socket, driver)
        buttonsBlock.append(driverRow)
    }
}

function createDriverRow(socket, driver) {
    const driverRow = document.createElement("div")
    driverRow.classList.add("line-cross-driver")

    const button = document.createElement("button")
    button.type = "button"

    const isFinished = driver.finishedAt != null

    button.textContent = isFinished
        ? "Finished"
        : `${driver.carNumber}`

    button.disabled = isFinished

    button.addEventListener("click", () => {
        if (!socket.connected) return

        button.disabled = true

        socket.emit("lap_line_tracker:line_crossed", {
            carNumber: driver.carNumber
        })
    })

    driverRow.append(button)

    return driverRow
}