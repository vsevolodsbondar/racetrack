import authenticate from '../auth/auth.js'

import {
  createRaceSessionsView,
  createNewRaceButton,
  renderDriverForms,
  createInfoWindow,
  renderInfo,
  renderRaceQueue,
} from './frontDeskView.js'

async function enterDesk() {
    await authenticate("front-desk")

    const socket = io()

    createRaceSessionsView()
    createNewRaceButton(socket)

    const infoWindow = createInfoWindow()

    socket.on('connect', () => {
        console.log('front desk connected on socket:', socket.id)
        socket.emit('join_room', 'front-desk')
    })

    socket.on('current_info:updated', (data) => {
        renderInfo(infoWindow, data.currRaceInfo, socket)
        renderDriverForms(socket, data.currRaceInfo)
        renderRaceQueue(data.raceQueue)
    })
}

enterDesk()