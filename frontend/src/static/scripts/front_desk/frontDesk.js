import authenticate from '../auth/auth.js'

import {
  createRaceSessionsView,
  createNewRaceButton,
  createDriverRegistrationForm,
  createDriverDeletionForm,
  createInfoWindow,
  renderInfo,
  addDriverView
} from './frontDeskView.js'


async function enterDesk() {
    createRaceSessionsView()

    await authenticate("front-desk")

    const socket = io()

    socket.on('connect', () => {
      console.log('front desk connected on socket:', socket.id)
      socket.emit('join_room', 'front-desk')
    })

    addDriverView(socket)

    createNewRaceButton(socket)
    createDriverRegistrationForm(socket)
    createDriverDeletionForm(socket)

    const infoWindow = createInfoWindow()

    socket.on('current_race:updated', (data) => {
      renderInfo(infoWindow, data)
    })
}

enterDesk()