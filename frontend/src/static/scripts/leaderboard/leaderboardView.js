export function createLeaderboardView() {
    const lapLineTrackersDiv = document.createElement("div")
    lapLineTrackersDiv.id = "lapLineTrackersDiv"
    lapLineTrackersDiv.classList.add("lapLineTracker")

    const dashboard = document.createElement("div")
    dashboard.classList.add("dashboard")
    
    const carsAndDrivers = document.createElement("section")
    carsAndDrivers.classList.add("carsAndDrivers")

    const fastestLaps = document.createElement("section")
    fastestLaps.classList.add("fastestLaps")

    const remTime = document.createElement("section")
    remTime.classList.add("remTime")

    const flagStatus = document.createElement("section")
    flagStatus.classList.add("flagStatus")

    dashboard.append(carsAndDrivers, fastestLaps, remTime, flagStatus)
    lapLineTrackersDiv.append(dashboard)
    document.body.append(lapLineTrackersDiv)

    return lapLineTrackersDiv
}

export function renderActiveRaceInfo(activeRaceInfo) {
    const infoWindow = document.querySelector(".carsAndDrivers")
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

export function renderFastestLaps(activeRaceInfo) {
    const fastersLapsSection = document.querySelector(".fastestLaps")
    fastersLapsSection.replaceChildren()

    if (!activeRaceInfo) return

    const leaders = document.createElement("div")
    leaders.textContent = "Lap records"     

    fastersLapsSection.appendChild(leaders)
}

export function renderRemainingRaceTime(activeRaceInfo) {
    const remTime = document.querySelector(".remTime")
    remTime.replaceChildren()

    if (!activeRaceInfo) return

    const timeBlock = document.createElement("div")
    timeBlock.textContent = "Time left:"

    const countdownTimer = document.createElement("div")
    countdownTimer

    remTime.appendChild(timeBlock)

    const ms = remain % 1000
    const totalSec = Math.floor(remain / 1000)
    const min = Math.floor(totalSec / 60)
    const sec = totalSec % 60

    countdownDiv.textContent =
        `${String(min).padStart(2, "0")}:` +
        `${String(sec).padStart(2, "0")}:` +
        `${String(ms).padStart(3, "0")}`
}

export function renderFlags(activeRaceInfo) {
    const flags = document.querySelector(".flagStatus")
    flags.replaceChildren()

    if (!activeRaceInfo) return

    const flagBlock = document.createElement("div")
    flagBlock.textContent = "Current flag:"     

    flags.appendChild(flagBlock)
}

function formatMs(ms) {
    const totalSeconds = Math.floor(ms / 1000)
    console.log(totalSeconds)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const miliscds = ms % 1000

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(miliscds).padStart(3, '0')}`
}