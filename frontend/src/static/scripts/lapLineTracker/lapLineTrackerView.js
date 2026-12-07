export function createTrackerView() {
    const lapLineTrackersDiv = document.createElement("div")
    lapLineTrackersDiv.id = "lapLineTrackersDiv"
    lapLineTrackersDiv.classList.add("lapLineTracker")

    const dashboard = document.createElement("div")
    dashboard.classList.add("lap-line-dashboard")
    
    const currRaceInfo = document.createElement("section")
    currRaceInfo.classList.add("currRaceInfo")

    const lapLineRegButtons = document.createElement("section")
    lapLineRegButtons.classList.add("lapLineRegButtons")

    const formErrMsg = document.createElement("p")
    formErrMsg.id = "formErrMsg"
    formErrMsg.classList.add("error-message")

    lapLineRegButtons.append(formErrMsg)
    dashboard.append(currRaceInfo, lapLineRegButtons)
    lapLineTrackersDiv.append(dashboard)
    document.body.append(lapLineTrackersDiv)

    return lapLineTrackersDiv
}
