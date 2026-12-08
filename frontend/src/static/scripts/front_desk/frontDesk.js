import authenticate from '../auth/auth.js'

import {
  createRaceSessionsView,
  renderDriverForms,
  renderInfo,
  renderNewRaceButton,
  renderRaceQueue,
} from './frontDeskView.js'

async function enterDesk() {
    await authenticate("front-desk")

    const socket = io()

    createRaceSessionsView()

    socket.on('connect', () => {
        console.log('front desk connected on socket:', socket.id)
        socket.emit('join_room', 'front-desk')
    })

    socket.on('current_info:updated', (data) => {
        console.log(data)
        renderInfo(data.currRaceInfo, socket)
        renderDriverForms(socket, data.currRaceInfo)
        renderRaceQueue(data.raceQueue, socket)
        renderNewRaceButton(socket, data.currRaceInfo)
    })
}

enterDesk()