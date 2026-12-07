import authenticate from '../auth/auth.js'

import {

} from './lapLineTrackerView.js'

async function enterDesk() {
    await authenticate("front-desk")

    const socket = io()

    createRaceSessionsView()

    socket.on('connect', () => {
        console.log('lap line tracker connected on socket:', socket.id)
        socket.emit('join_room', 'lap-line-tracker')
    })

    socket.on('current_info:updated', (data) => {

    })
}

enterDesk()