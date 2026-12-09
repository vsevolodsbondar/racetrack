import authenticate from '../auth/auth.js'

import {
    createRaceControlView,
    renderRaceControl,
    renderTimer,
    showError
} from './raceControlView.js'

async function enterRaceControl() {
    // socket is created only after the password is checked
    await authenticate("race-control")

    const socket = io()

    createRaceControlView()

    socket.on('connect', () => {
        console.log('race control connected on socket:', socket.id)
        socket.emit('join_room', 'race-control')
    })

    // the whole race state (active race, next race, flag)
    socket.on('race_control:info_updated', (info) => {
        renderRaceControl(info, socket)
    })

    // remaining time. Timer IS UNIFIED FOR THE WHOLE PROJECT
    socket.on('countdown:tick', (remaining) => {
        renderTimer(remaining)
    })

    socket.on('race_control:error', (message) => {
        showError(message)
    })
}

enterRaceControl()
