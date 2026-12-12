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

            li.append(
                `Car #${driver.carNumber}: ${driver.driverName}`,
                document.createElement("br"),
                `Fastest lap: ${formatMs(driver.fastestLap)}`
            )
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
            li.textContent = `Car #${driver.carNumber}: ${driver.driverName}`
            finishedList.append(li)
        }

        finishedBlock.append(finishedTitle, finishedList)
        infoWindow.append(finishedBlock)
    }
}

export function renderFastestLaps(activeRaceInfo) {
    const fastestLapsSection = document.querySelector(".fastestLaps")
    fastestLapsSection.replaceChildren()

    if (!activeRaceInfo) return

    const title = document.createElement("h2")
    title.textContent = "Fastest laps"

    const driversList = document.createElement("ol")
    driversList.classList.add("fastest-laps-list")

    // Sort drivers by fastest lap
    const sortedDrivers = [...activeRaceInfo.drivers].sort((a, b) => {
        // Drivers without completed laps go to the bottom
        if (a.fastestLap == null && b.fastestLap == null) {
            return a.carNumber - b.carNumber
        }

        if (a.fastestLap == null) return 1
        if (b.fastestLap == null) return -1

        // Ascending order: fastest time first
        return a.fastestLap - b.fastestLap
    })

    const indexPlaces = new Map([
        ["0", "1st"],
        ["1", "2nd"],
        ["2", "3rd"],
        ["3", "4th"],
        ["4", "5th"],
        ["5", "6th"],
        ["6", "7th"],
        ["7", "8th"],
    ])
    for (const [index, driver] of sortedDrivers.entries()) {
        const li = document.createElement("li")

        const driverInfo = document.createElement("span")
        driverInfo.textContent =
            `${indexPlaces.get(String(index))}: ${driver.driverName} - Car #${driver.carNumber}`

        const lapTime = document.createElement("span")
        lapTime.textContent = driver.fastestLap != null
            ? formatMs(driver.fastestLap)
            : "No completed laps"

        li.append(driverInfo, lapTime)
        driversList.append(li)
    }

    fastestLapsSection.append(title, driversList)
}

export function renderRemainingRaceTime(timeData) {
    const remTime = document.querySelector(".remTime")
    remTime.replaceChildren()

    const timeBlock = document.createElement("div")
    timeBlock.textContent = "Time left:"

    const countdownTimer = document.createElement("div")
    countdownTimer.textContent = formatMs(timeData)

    timeBlock.appendChild(countdownTimer)
    remTime.appendChild(timeBlock)
}

const flagsMap = new Map([
    ["safe", "flag-safe"],
    ["danger", "flag-danger"],
    ["hazard", "flag-hazard"],
    ["finish", "flag-finish"]
])

export function renderFlags(activeRaceInfo) {    
    const flagStatus = document.querySelector(".flagStatus")
    flagStatus.replaceChildren()

    if (!activeRaceInfo) return

    const flagBlock = document.createElement("div")
    flagBlock.textContent = `Current flag:`
    const flag = document.createElement("div")
    flag.classList.add("flag_style")

    flag.classList.add(flagsMap.get(activeRaceInfo.raceFlag))

    flagBlock.appendChild(flag)
    flagStatus.appendChild(flagBlock)
}

function formatMs(ms) {
    if (!ms) {
        return "00:00:000"
    }  
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const miliscds = ms % 1000

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(miliscds).padStart(3, '0')}`
}