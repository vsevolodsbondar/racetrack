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
      console.log("data after button", data)
      renderInfo(infoWindow, data.currRaceInfo, socket)
      renderDriverForms(socket, data.currRaceInfo)
    })

    createRaceSessionsView()
    createNewRaceButton(socket)

    const infoWindow = createInfoWindow()
}

enterDesk()