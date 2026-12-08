import authenticate from '../auth/auth.js'

import {
  createTrackerView,
  renderActiveRaceInfo,
  renderRegisterLineCrossBlock,
} from './lapLineTrackerView.js'

async function enterDesk() {
    await authenticate("lap-line-tracker")

    const socket = io()

    createTrackerView()

    socket.on('connect', () => {
        console.log('lap line tracker connected on socket:', socket.id)
        socket.emit('join_room', 'lap-line-tracker')
    })

    socket.on('current_info:updated', (data) => {
      renderActiveRaceInfo(data.activeRaceInfo)
      renderRegisterLineCrossBlock(socket, data.activeRaceInfo)
    })
}

enterDesk()