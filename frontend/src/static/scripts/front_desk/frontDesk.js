import authenticate from '../auth/auth.js'

import {
  createRaceSessionsView,
  createNewRaceButton,
  renderDriverForms,
  createInfoWindow,
  renderInfo
} from './frontDeskView.js'


async function enterDesk() {
    await authenticate("front-desk")
    const socket = io()

    socket.on('connect', () => {
      console.log('front desk connected on socket:', socket.id)
      socket.emit('join_room', 'front-desk')
    })

    socket.on('current_race:updated', (data) => {
      renderInfo(infoWindow, data, socket)
      renderDriverForms(socket, data.hasRace)
    })

    createRaceSessionsView()
    createNewRaceButton(socket)

    const infoWindow = createInfoWindow()
}

enterDesk()