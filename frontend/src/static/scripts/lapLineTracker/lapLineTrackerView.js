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

    console.log(activeRaceInfo)
    if (!activeRaceInfo) return

    const list = document.createElement("ul")
    list.textContent = `Race #${activeRaceInfo.raceNumber} is going!`
    for (const d of activeRaceInfo.drivers) {
        const li = document.createElement("li")
        li.textContent = `Car ${d.carNumber}: ${d.driverName}`
        list.append(li)
    }

    infoWindow.append(list)
}