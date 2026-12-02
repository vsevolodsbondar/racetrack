export function createRaceSessionsView() {
    const raceSessionsDiv = document.createElement("div")
    raceSessionsDiv.id = "raceSessionsDiv"
    raceSessionsDiv.classList.add("front-desk")

    document.body.append(raceSessionsDiv)

    const raceSessionManaging = document.createElement("div")
    raceSessionManaging.classList.add("raceSessionManaging")
    raceSessionsDiv.append(raceSessionManaging)

    return raceSessionsDiv
}

export function createNewRaceButton(socket) {
    const raceSessionView = document.querySelector(".front-desk")

    const button = document.createElement("button")
    button.textContent = "Create New Race"

    button.addEventListener('click', () => {
        socket.emit('front_desk:new_race_pressed')
    })

    raceSessionView.append(button)
}

export function createDriverRegistrationForm(socket) {
    const raceSessionView = document.querySelector(".front-desk")

    const regForm = document.createElement("div")
    regForm.classList.add("driverAddingForm")

    const nameInput = document.createElement("input")
    nameInput.placeholder = "Driver name"

    const carInput = document.createElement("input")
    carInput.type = "text"
    carInput.placeholder = "Car number"

    const regDriver = document.createElement("button")
    regDriver.textContent = "Register Driver"

    regDriver.addEventListener('click', () => {
        socket.emit('front_desk:racer_registration_pressed', {
            carNumber: carInput.value.trim(),
            name: nameInput.value.trim()
        })

        nameInput.value = ""
        carInput.value = ""
    })

    regForm.append(nameInput, carInput, regDriver)
    raceSessionView.append(regForm)
}

export function createDriverDeletionForm(socket) {
    const raceSessionView = document.querySelector(".front-desk")

    const removeForm = document.createElement("div")
    removeForm.classList.add("driverRemovingForm")

    const removeCarInput = document.createElement("input")
    removeCarInput.type = "text"
    removeCarInput.placeholder = "Car number"

    const removeDriver = document.createElement("button")
    removeDriver.textContent = "Remove Driver"

    removeDriver.addEventListener('click', () => {
        socket.emit('front_desk:racer_deletion_pressed', {
            carNumber: removeCarInput.value.trim()
        })

        removeCarInput.value = ""
    })

    removeForm.append(removeCarInput, removeDriver)
    raceSessionView.append(removeForm)
}

export function createInfoWindow() {
    const infoWindow = document.createElement("div")
    infoWindow.classList.add("info-window")

    document.body.append(infoWindow)

    return infoWindow
}

export function renderInfo(infoWindow, currRaceInfo, socket) {
    infoWindow.replaceChildren()

    if (!currRaceInfo) {
        return
    }

    const title = document.createElement("h3")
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
    infoWindow.append(registerRaceButton)

    registerRaceButton.addEventListener('click', () => {
        socket.emit('front_desk:register_race_pressed')
    })

    infoWindow.append(list)
}

export function renderDriverForms(socket, currRaceInfo) {
    let regForm = document.querySelector(".driverAddingForm")
    let removeForm = document.querySelector(".driverRemovingForm")

    if (currRaceInfo) {
        if (!regForm) {
            createDriverRegistrationForm(socket)
        }

        if (!removeForm) {
            createDriverDeletionForm(socket)
        }
    } else {
        regForm?.remove()
        removeForm?.remove()
    }
}

export function raceQueueList(raceQueue) {
    console.log("race queue", raceQueue)
}