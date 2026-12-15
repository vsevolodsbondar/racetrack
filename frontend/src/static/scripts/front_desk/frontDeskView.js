export function createRaceSessionsView() {
    const raceSessionsDiv = document.createElement("div")
    raceSessionsDiv.id = "raceSessionsDiv"
    raceSessionsDiv.classList.add("front-desk")

    const dashboard = document.createElement("div")
    dashboard.classList.add("race-dashboard")

    const raceSessionManaging = document.createElement("section")
    raceSessionManaging.classList.add("raceSessionManaging")

    const managingTitle = document.createElement("h2")
    managingTitle.textContent = "Race Management"

    const formParts = document.createElement("div")
    formParts.classList.add("formParts")

    const raceInfo = document.createElement("div")
    raceInfo.classList.add("raceInfo")

    const formErrMsg = document.createElement("p")
    formErrMsg.id = "formErrMsg"
    formErrMsg.classList.add("error-message")

    raceSessionManaging.append(managingTitle, formParts, raceInfo, formErrMsg)
    dashboard.append(raceSessionManaging)
    raceSessionsDiv.append(dashboard)
    document.body.append(raceSessionsDiv)

    return raceSessionsDiv
}

export function renderInfo(currRaceInfo, socket) {
    const infoWindow = document.querySelector(".formParts")
    // infoWindow.classList.add("info-window")
    infoWindow.replaceChildren()

    if (!currRaceInfo) return

    const title = document.createElement("h3")
    title.classList.add("race_number")
    title.textContent = `Race #${currRaceInfo.raceNumber}`
    
    infoWindow.append(title)

    if (currRaceInfo.drivers.length === 0) {
        infoWindow.append("No drivers yet")
        return
    }

    const list = document.createElement("ul")

    for (const d of currRaceInfo.drivers) {
        const li = document.createElement("li")
        li.textContent = `Car ${d.carNumber}: ${d.driverName}`
        list.append(li)
    }

    const registerRaceButton = document.createElement("button")
    registerRaceButton.textContent = "Register race"

    registerRaceButton.addEventListener('click', () => {
        if (currRaceInfo.drivers.length < 2) {
            showError("Minimum 2 drivers has to be registered.")
            return
        }
        socket.emit('front_desk:register_race_pressed')
    })

    infoWindow.append(list, registerRaceButton)
}

export function renderNewRaceButton(socket, currRaceInfo) {
    const raceSessionView = document.querySelector(".formParts")

    raceSessionView.querySelector(".newRaceButton")?.remove()

    if (currRaceInfo) return

    const button = document.createElement("button")
    button.classList.add("newRaceButton")
    button.textContent = "New Race"

    button.addEventListener('click', () => {
        socket.emit('front_desk:new_race_pressed')
    })

    raceSessionView.append(button)
}

export function createDriverRegistrationForm(socket, drivers) {
    const raceSessionView = document.querySelector(".formParts")

    const regForm = document.createElement("div")
    regForm.classList.add("driverAddingForm")

    const containerForRegFormParts = document.createElement("div")
    containerForRegFormParts.classList.add("formParts")

    const formDescription = document.createElement("p")
    formDescription.classList.add("form-description")
    formDescription.textContent = "Register a new driver for the current race"

    const formControls = document.createElement("div")
    formControls.classList.add("form-controls")

    const nameInput = document.createElement("input")
    nameInput.placeholder = "Driver name"

    const carSelect = document.createElement("select")
    carSelect.classList.add("carSelect")
    const occupiedNumbers = drivers.map(driver => driver.carNumber)
    for (let i = 1; i <= 8; i++) {
        if (!occupiedNumbers.includes(i)) {
            const option = document.createElement("option")
            option.value = i
            option.textContent = `Car ${i}`

            carSelect.append(option)
        }
    }
    
    const regDriver = document.createElement("button")
    regDriver.textContent = "Add Driver"
    if (occupiedNumbers.length == 8 ) {
        regDriver.disabled
        regDriver.classList.add("disabled_button")
    }

    regDriver.addEventListener('click', () => {
        if (nameInput.value.trim() === "" || nameInput.value.trim().length < 2) {
            showError("Invalid driver name!")
            return
        }

        if (occupiedNumbers.length == 8) {
            showError("All cars are occupied!")
            return
        }

        const currDrivers = drivers.map(driver => driver.driverName) 
        for (const dName of currDrivers) {
            if (dName === nameInput.value.trim()) {
                showError("This driver name already used!")
                return
            }
        }

        socket.emit('front_desk:racer_registration_pressed', {
            carNumber: Number(carSelect.value),
            name: nameInput.value.trim()
        })

        nameInput.value = ""
        carSelect.selectedIndex = 0
    })


    formControls.append(nameInput, carSelect, regDriver)
    containerForRegFormParts.append(formDescription, formControls)
    regForm.append(containerForRegFormParts)
    raceSessionView.append(regForm)
}

export function createDriverDeletionForm(socket, drivers) {
    if (drivers.length === 0) {
        return
    }
    const raceSessionView = document.querySelector(".formParts")

    const removeForm = document.createElement("div")
    removeForm.classList.add("driverRemovingForm")
    
    const containerForDelFormParts = document.createElement("div")
    containerForDelFormParts.classList.add("formParts")

    const formDescription = document.createElement("p")
    formDescription.classList.add("form-description")
    formDescription.textContent = "Remove driver from the race"

    const formControls = document.createElement("div")
    formControls.classList.add("form-controls")

    const carSelect = document.createElement("select")
    carSelect.classList.add("carSelect")
    for (let driver of drivers) {
        const option = document.createElement("option")
        option.value = driver.carNumber
        option.textContent = `Car ${driver.carNumber} - ${driver.driverName}`

        carSelect.append(option)
    }

    const removeDriver = document.createElement("button")
    removeDriver.textContent = "Remove Driver"

    removeDriver.addEventListener('click', () => {
        socket.emit('front_desk:racer_deletion_pressed', {
            carNumber: Number(carSelect.value)
        })

        carSelect.selectedIndex = 0
    })  

    formControls.append(carSelect, removeDriver)
    containerForDelFormParts.append(formDescription, formControls)
    removeForm.append(containerForDelFormParts)
    raceSessionView.append(removeForm)
}

export function renderDriverForms(socket, currRaceInfo) {
    let regForm = document.querySelector(".driverAddingForm")
    let removeForm = document.querySelector(".driverRemovingForm")

    if (currRaceInfo) {
        regForm?.remove()
        removeForm?.remove()

        createDriverRegistrationForm(socket, currRaceInfo.drivers)
        createDriverDeletionForm(socket, currRaceInfo.drivers)
    } else {
        regForm?.remove()
        removeForm?.remove()
    }
}

export function renderRaceQueue(raceQueue, socket) {
    document.querySelector(".raceQueueDiv")?.remove()

    const raceQueueDiv = document.createElement("section")
    raceQueueDiv.classList.add("raceQueueDiv")

    const raceQueueTitle = document.createElement("h2")
    raceQueueTitle.textContent = "Planned Races:"

    const raceList = document.createElement("div")
    raceList.classList.add("race-queue")

    raceQueueDiv.append(raceQueueTitle,raceList)

    if (!raceQueue || raceQueue.length === 0) {
        const emptyMessage = document.createElement("p")
        emptyMessage.textContent = "No scheduled races yet."
        emptyMessage.classList.add("empty-message")

        raceList.append(emptyMessage)
    } else {
        raceQueue.forEach((race, index) => {
        const plannedRace = document.createElement("details")
        plannedRace.classList.add("planned-race")

        // Summary
        const raceSummary = document.createElement("summary")
        raceSummary.classList.add("race-summary")

        const racePos = document.createElement("span")
        racePos.classList.add("race-pos")
        racePos.textContent = index + 1

        const raceTitle = document.createElement("span")
        raceTitle.classList.add("race-title")
        raceTitle.textContent = `Race #${race.raceNumber}`

        const raceStatus = document.createElement("span")
        raceStatus.classList.add("race-status")
        raceStatus.textContent = `${race.drivers.length} drivers`

        raceSummary.append(racePos, raceTitle, raceStatus)

        // Expandable content
        const raceContent = document.createElement("div")
        raceContent.classList.add("race-content")

        const cancelButton = document.createElement("button")
        cancelButton.textContent = "Cancel race"

        let confirmationTimer = null
        let isAwaitingConfirmation = false

        cancelButton.addEventListener('click', () => {

            if (!isAwaitingConfirmation) {
                isAwaitingConfirmation = true
                cancelButton.textContent = "Confirm cancellation"

                confirmationTimer = setTimeout(() => {
                    isAwaitingConfirmation = false
                    cancelButton.textContent = "Cancel race"
                    confirmationTimer = null
                }, 3000)

                return
            }

            clearTimeout(confirmationTimer)
            confirmationTimer = null

            isAwaitingConfirmation = false

            socket.emit('front_desk:race_cancel_pressed', {
                raceID: race.raceNumber
            })
        })

        const driversList = document.createElement("ul")
        driversList.classList.add("drivers-list")

        if (race.drivers.length === 0) {
            const emptyDrivers = document.createElement("li")
            emptyDrivers.textContent = "No drivers registered"
            driversList.append(emptyDrivers)
        } else {
            race.drivers.forEach(driver => {
                const driverItem = document.createElement("li")
                driverItem.textContent =
                    `Car #${driver.carNumber} — ${driver.driverName}`

                driversList.append(driverItem)
            })
        }

    raceContent.append(driversList, cancelButton)

    plannedRace.append(raceSummary, raceContent)
    raceList.append(plannedRace)
})
    }

    document.querySelector(".race-dashboard").append(raceQueueDiv)

    return raceQueueDiv
}


function showError(message) {
    const formErrMsg = document.querySelector("#formErrMsg")
    formErrMsg.textContent = message
    formErrMsg.classList.add("visible")

    setTimeout(() => {
        formErrMsg.classList.remove("visible")
    }, 2000)
}