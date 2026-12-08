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

export function renderActiveRaceInfo(activeRaceInfo){
    const infoWindow = document.querySelector(".currRaceInfoTracker")
    infoWindow.replaceChildren()
    console.log("activeRaceInfo", activeRaceInfo)
    if (!activeRaceInfo) return

    const list = document.createElement("ul")
    list.textContent = `Race #${activeRaceInfo.raceNumber} is going!`
    for (const d of activeRaceInfo.drivers) {
        const li = document.createElement("li")
        let lapInfo

        if (d.finishedAt != null) {
            lapInfo = "Finished"
        } else if (d.currentLap) {
            lapInfo = `Lap ${d.currentLap.lapNumber}`
        } else {
            lapInfo = "Waiting for first crossing"
        }

        li.textContent = `${lapInfo}. Car ${d.carNumber}: ${d.driverName}`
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

    for (const driver of activeRaceInfo.drivers) {
        const driverRow = document.createElement("div")
        driverRow.classList.add("line-cross-driver")

        const driverInfo = document.createElement("span")
        driverInfo.textContent = `Car ${driver.carNumber}: ${driver.driverName}`

        const button = document.createElement("button")
        button.type = "button"
        const isFinished = driver.finishedAt != null
        button.textContent = isFinished ? "Finished" : "Register crossing"
        button.disabled = isFinished

        button.addEventListener("click", () => {
            if (!socket.connected) return

            socket.emit("lap_line_tracker:line_crossed", {
                carNumber: driver.carNumber
            })
        })

        driverRow.append(driverInfo, button)
        buttonsBlock.append(driverRow)
    }
}