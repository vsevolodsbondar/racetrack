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

    const lapGroups = new Map()
    const finishedDrivers = []

    for (const driver of activeRaceInfo.drivers) {
        if (driver.finishedAt != null) {
            finishedDrivers.push(driver)
            continue
        }

        const lapNumber = driver.currentLap?.lapNumber ?? "Not started"

        if (!lapGroups.has(lapNumber)) {
            lapGroups.set(lapNumber, [])
        }

        lapGroups.get(lapNumber).push(driver)
    }

    const sortedLapGroups = [...lapGroups.entries()]
        .sort(([lapA], [lapB]) => lapB - lapA)

    for (const [lapNumber, drivers] of sortedLapGroups) {
        const lapBlock = document.createElement("section")
        lapBlock.classList.add("lap-group")

        const lapTitle = document.createElement("h3")
        lapTitle.textContent = `Lap: ${lapNumber}`

        const driverList = document.createElement("ul")

        for (const driver of drivers) {
            const li = document.createElement("li")

            li.textContent = `Car ${driver.carNumber}: ${driver.driverName}. Fastest lap: ${formatMs(driver.fastestLap)}`
            driverList.append(li)
        }

        lapBlock.append(lapTitle, driverList)
        infoWindow.append(lapBlock)
    }

    //showing finished drivers
    if (finishedDrivers.length > 0) {
        const finishedBlock = document.createElement("section")
        finishedBlock.classList.add("lap-group", "finished-group")

        const finishedTitle = document.createElement("h3")
        finishedTitle.textContent = "Finished"

        const finishedList = document.createElement("ul")

        for (const driver of finishedDrivers) {
            const li = document.createElement("li")
            li.textContent = `Car ${driver.carNumber}: ${driver.driverName}`
            finishedList.append(li)
        }

        finishedBlock.append(finishedTitle, finishedList)
        infoWindow.append(finishedBlock)
    }
}

export function renderRegisterLineCrossBlock(socket, activeRaceInfo) {
    const buttonsBlock = document.querySelector(".lapLineRegButtons")
    buttonsBlock.replaceChildren()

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

function formatMs(ms) {
    const totalSeconds = Math.floor(ms / 1000)
    console.log(totalSeconds)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const miliscds = ms % 1000

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(miliscds).padStart(3, '0')}`
}