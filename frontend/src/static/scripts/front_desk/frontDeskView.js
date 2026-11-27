export function createRaceSessionsView() {
    const raceSessionsDiv = document.createElement("div")
    raceSessionsDiv.id = "raceSessionsDiv"
    raceSessionsDiv.classList.add("front-desk")

    document.body.append(raceSessionsDiv)

    const deskList = document.createElement("ul")
    raceSessionsDiv.append(deskList)

    return raceSessionsDiv
}

export function createNewRaceButton(socket) {
    const button = document.createElement("button")
    button.textContent = "Create New Race"

    button.addEventListener('click', () => {
        socket.emit('front_desk:new_race_pressed')
    })

    document.body.append(button)
}

export function createDriverRegistrationForm(socket) {
    const regForm = document.createElement("div")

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
    document.body.append(regForm)
}

export function createDriverDeletionForm(socket) {
    const removeForm = document.createElement("div")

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
    document.body.append(removeForm)
}

export function createInfoWindow() {
    const infoWindow = document.createElement("div")
    infoWindow.classList.add("info-window")
    document.body.append(infoWindow)

    return infoWindow
}

export function renderInfo(infoWindow, { hasRace, drivers }) {
    infoWindow.replaceChildren()

    const title = document.createElement("h3")
    title.textContent = "Current race"
    infoWindow.append(title)

    if (!hasRace) {
        infoWindow.append("No current race")
        return
    }

    if (drivers.length === 0) {
        infoWindow.append("No drivers yet")
        return
    }

    const list = document.createElement("ul")

    for (const d of drivers) {
        const li = document.createElement("li")
        li.textContent = `Car ${d.carNumber}: ${d.driverName}`
        list.append(li)
    }

    infoWindow.append(list)
}

export function addDriverView(socket) {
    const deskList = document.createElement("ul")
    const raceSessionsDiv = document.querySelector("#raceSessionsDiv")
    raceSessionsDiv.append(deskList)

    const reg = document.createElement("div")
    reg.textContent = "Register User"

    reg.addEventListener('click', () => {
        socket.emit('registration_pressed')
    })

    document.body.append(reg)
}
