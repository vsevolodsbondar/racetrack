import authenticate from '../auth/auth.js'

import {
  createRaceSessionsView,
  createNewRaceButton,
  renderDriverForms,
  createInfoWindow,
  renderInfo,
  raceQueueList,
} from './frontDeskView.js'


async function enterDesk() {
    await authenticate("front-desk")
    const socket = io()

    socket.on('connect', () => {
      console.log('front desk connected on socket:', socket.id)
      socket.emit('join_room', 'front-desk')
    })

    socket.on('current_info:updated', (data) => {
      console.log("full data", data)
      renderInfo(infoWindow, data.currRaceInfo, socket)
      renderDriverForms(socket, data.currRaceInfo)
      raceQueueList(data.raceQueue)
    })

    createRaceSessionsView()
    createNewRaceButton(socket)

    const infoWindow = createInfoWindow()
}

enterDesk()