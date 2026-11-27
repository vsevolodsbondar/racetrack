import authenticate from './auth/auth.js'

async function enterDesk(){
    const raceSessionsDiv = document.createElement("div")
    raceSessionsDiv.id = "raceSessionsDiv"
    raceSessionsDiv.classList.add("front-desk")

    document.body.append(raceSessionsDiv)

    await authenticate("front-desk")

    //socket created
    const socket = io()

    socket.on('connect', () => {
        console.log('front desk connected on socket:', socket.id)
        socket.emit('join_room', 'front-desk')
    })

    addDriverView(socket)
}

enterDesk()

function addDriverView() {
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