export function createNextRaceView() {
    const nextRaceDiv = document.createElement("div")
    nextRaceDiv.classList.add("nextRaceDiv")

    const nextRaceDashboard = document.createElement("div")
    nextRaceDashboard.classList.add("nextRaceDashboard")

    const carsAndDrivers = document.createElement("section")
    carsAndDrivers.classList.add("carsAndDrivers")

    nextRaceDashboard.append(carsAndDrivers)
    nextRaceDiv.append(nextRaceDashboard)
    document.body.append(nextRaceDiv)
}

export function renderNextRace(nextRaceInfo, activeRaceEnded) {
    const infoWindow = document.querySelector(".nextRaceDiv .carsAndDrivers")
    infoWindow.replaceChildren()

    const title = document.createElement("h2")
    title.classList.add("next-race-title")

    if (!nextRaceInfo || nextRaceInfo.length === 0) {
        title.textContent = "No scheduled races yet."
        infoWindow.appendChild(title)
        return
    }

    let optionalPart = ""
    activeRaceEnded ? optionalPart = "Drivers, proceed to the paddock!" : ""

    title.append(
        `Race #${nextRaceInfo.raceNumber} is about to start!`,
        document.createElement("br"),
        optionalPart
    )

    const driverList = document.createElement("ul")
    driverList.classList.add("next-race-list")

    for (const driver of nextRaceInfo.drivers) {
        const li = document.createElement("li")

        li.classList.add("next-race-driver")
        li.textContent = `Car #${driver.carNumber}: ${driver.driverName}`

        driverList.append(li)
    }

    infoWindow.append(title, driverList)
}