import authenticate from '../auth/auth.js'

import {
  createLeaderboardView,
  renderActiveRaceInfo,
} from './leaderboardView.js'

async function enterLeaderBoard() {
    const socket = io()

    createLeaderboardView()

    socket.on('connect', () => {
        console.log('leaderboard connected on socket:', socket.id)
        socket.emit('join_room', 'leaderboard')
    })

    socket.on('leaderboard_info:updated', (data) => {
      renderActiveRaceInfo(data.activeRaceInfo)
    })
}

enterLeaderBoard()