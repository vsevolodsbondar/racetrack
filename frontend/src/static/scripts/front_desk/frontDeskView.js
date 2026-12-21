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

    raceSessionManaging.append(managingTitle, formParts, raceInfo)
    dashboard.append(raceSessionManaging)
    raceSessionsDiv.append(dashboard)
    document.body.append(raceSessionsDiv)

    return raceSessionsDiv
}


export function renderInfo(currRaceInfo, socket) {
    const infoWindow = document.querySelector(".formParts")
    infoWindow.replaceChildren()

    if (!currRaceInfo) return

    const title = document.createElement("h3")
    title.classList.add("race_number")
    title.textContent = `Race #${currRaceInfo.raceNumber}`

    const driversSection = document.createElement("section")
    driversSection.classList.add("current-race-drivers")

    const driversList = document.createElement("ul")
    driversList.classList.add("current-race-drivers-list")

    if (currRaceInfo.drivers.length === 0) {
        const emptyMessage = document.createElement("p")
        emptyMessage.classList.add("empty-message")
        emptyMessage.textContent = "No drivers registered yet."

        driversSection.append(emptyMessage)
        infoWindow.append(title, driversSection)
        return
    }

    for (const driver of currRaceInfo.drivers) {
        const item = document.createElement("li")

        const carNumber = document.createElement("span")
        carNumber.classList.add("car-number")
        carNumber.textContent = `#${driver.carNumber}`

        const driverName = document.createElement("span")
        driverName.classList.add("driver-name")
        driverName.textContent = driver.driverName

        item.append(carNumber, driverName)
        driversList.append(item)
    }

    driversSection.append(driversList)

    const registerRaceButton = document.createElement("button")
    registerRaceButton.textContent = "Register race"

    registerRaceButton.addEventListener("click", () => {
        if (currRaceInfo.drivers.length < 2) {
            showError("Minimum 2 drivers has to be registered.")
            return
        }

        socket.emit("front_desk:register_race_pressed")
    })

    infoWindow.append(title, driversSection, registerRaceButton)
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

    const formErrMsg = document.createElement("p")
    formErrMsg.id = "formErrMsg"
    formErrMsg.classList.add("error-message")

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
            showError("Name should have at least 2 symbols.")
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
    raceSessionView.append(formErrMsg, regForm)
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
    raceQueueTitle.textContent = "Planned Races"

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

        const driversList = document.createElement("ul")
        driversList.classList.add("drivers-list")

        // buttons for editing
        const editButton = createRaceEditButton(race, socket, raceContent, driversList)
        const cancelButton = createRaceCancelButton(race, socket)
        const moveUpButton = createMoveRaceButton(race, socket,"up", index === 0)
        const moveDownButton = createMoveRaceButton(race, socket, "down", index === raceQueue.length - 1)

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

        raceContent.append(driversList, moveUpButton, moveDownButton, editButton, cancelButton)

        plannedRace.append(raceSummary, raceContent)
        raceList.append(plannedRace)
        })
    }

    document.querySelector(".race-dashboard").append(raceQueueDiv)

    return raceQueueDiv
}

function createRaceEditForm(race, socket, onCancel) {
    const form = document.createElement("div")
    form.classList.add("race-edit-form")

    const formErrMsg = document.createElement("p")
    formErrMsg.id = "editFormErrMsg"
    formErrMsg.classList.add("error-message")

    const driversContainer = document.createElement("div")
    driversContainer.classList.add("edit-drivers-list")

    race.drivers.forEach(driver => {
        const driverRow = createEditableDriverRow(
            driver,
            driversContainer,
        )

        driversContainer.append(driverRow)
    })

    updateAvailableCars(driversContainer)

    const saveButton = document.createElement("button")
    saveButton.textContent = "Save changes"

    saveButton.addEventListener("click", () => {
        const drivers = []

        driversContainer.querySelectorAll(".edit-driver-row")
            .forEach(row => {
                drivers.push({
                    driverName: row.querySelector(".driver-name").value.trim(),
                    carNumber: Number(row.querySelector(".car-number").value)
                })
            }) 

        const seen = new Set()
        const hasDuplicate = drivers.some(driver => {
            if(seen.has(driver.driverName)) {
                return true
            } 
            seen.add(driver.driverName)
            return false
        })

        if (hasDuplicate) {
            showEditError("Drivers can't have the same name")
            return
        }

        const invalidDriver = drivers.find(driver => driver.driverName.length < 2)

        if (invalidDriver) {
            showEditError(`Name ${invalidDriver.driverName} is invalid`)
            return
        }

        socket.emit("front_desk:race_edited", {
            raceNumber: race.raceNumber,
            drivers
        })
    })

    const cancelButton = document.createElement("button")
    cancelButton.textContent = "Cancel"
    cancelButton.addEventListener("click", onCancel)

    form.append(formErrMsg, driversContainer, saveButton, cancelButton)

    return form
}

function createEditableDriverRow(driver, driversContainer) {
    const row = document.createElement("div")
    row.classList.add("edit-driver-row")

    const formControls = document.createElement("div")
    formControls.classList.add("form-controls")

    const nameInput = document.createElement("input")
    nameInput.classList.add("driver-name")
    nameInput.value = driver.driverName
    nameInput.placeholder = "Driver name"

    const carSelect = document.createElement("select")
    carSelect.classList.add("carSelect", "car-number")

    for (let i = 1; i <= 8; i++) {
        const option = document.createElement("option")
        option.value = i
        option.textContent = `Car ${i}`

        if (i === driver.carNumber) {
            option.selected = true
        }

        carSelect.append(option)
    }

    carSelect.addEventListener("change", () => {
        updateAvailableCars(driversContainer)
    })

    const removeButton = document.createElement("button")
    removeButton.textContent = "Remove"

    removeButton.addEventListener("click", () => {
        const currentDriversCount = driversContainer.querySelectorAll(".edit-driver-row").length

        if (currentDriversCount <= 2) {
            showEditError("Race can't have less than 2 drivers.")
            return
        }

        row.remove()
        updateAvailableCars(driversContainer)
    })

    formControls.append(nameInput, carSelect, removeButton)
    row.append(formControls)

    return row
}

function updateAvailableCars(driversContainer) {
    const carSelects = [...driversContainer.querySelectorAll(".car-number")]

    carSelects.forEach(currentSelect => {
        const currentCar = Number(currentSelect.value)

        const occupiedNumbers = carSelects
            .filter(select => select !== currentSelect)
            .map(select => Number(select.value))

        currentSelect.replaceChildren()

        for (let i = 1; i <= 8; i++) {
            if (occupiedNumbers.includes(i) && i !== currentCar) {
                continue
            }

            const option = document.createElement("option")
            option.value = i
            option.textContent = `Car ${i}`
            option.selected = i === currentCar

            currentSelect.append(option)
        }
    })
}

function showError(message) {
    const formErrMsg = document.querySelector("#formErrMsg")
    formErrMsg.textContent = message
    formErrMsg.classList.add("visible")

    setTimeout(() => {
        formErrMsg.classList.remove("visible")
    }, 2000)
}

function showEditError(message) {
    const formErrMsg = document.querySelector("#editFormErrMsg")
    formErrMsg.textContent = message
    formErrMsg.classList.add("visible")

    setTimeout(() => {
        formErrMsg.classList.remove("visible")
    }, 2000)
}

function createRaceCancelButton(race, socket) {
    const cancelButton = document.createElement("button")
    cancelButton.textContent = "Cancel race"

    let confirmationTimer = null
    let isAwaitingConfirmation = false

    cancelButton.addEventListener("click", () => {
        if (!isAwaitingConfirmation) {
            isAwaitingConfirmation = true
            cancelButton.textContent = "Confirm race cancellation"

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

        socket.emit("front_desk:race_cancel_pressed", {
            raceID: race.raceNumber
        })
    })

    return cancelButton
}

function createRaceEditButton(race, socket, raceContent, driversList) {
    const editButton = document.createElement("button")
    editButton.textContent = "Edit race"

    editButton.addEventListener("click", () => {
        driversList.hidden = true
        editButton.disabled = true

        const editForm = createRaceEditForm(race, socket, () => {
            editForm.remove()
            driversList.hidden = false
            editButton.disabled = false
        })

        raceContent.append(editForm)
    })

    return editButton
}

function createMoveRaceButton(race, socket, direction, disabled = false) {
    const buttonText = direction === "up" ? "↑" : "↓"

    const button = document.createElement("button")
    button.textContent = buttonText
    button.disabled = disabled

    button.addEventListener("click", () => {
        socket.emit("front_desk:race_move_pressed", {
            raceNumber: race.raceNumber,
            direction
        })
    })

    return button
}