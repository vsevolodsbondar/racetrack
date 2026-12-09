import authenticate from '../auth/auth.js'

import {
  createLeaderboardView,
  renderActiveRaceInfo,
  renderFastestLaps,
  renderRemainingRaceTime,
  renderFlags,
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
      renderFastestLaps(data.activeRaceInfo)
      renderFlags(data.activeRaceInfo)
      renderRemainingRaceTime()
    })

    socket.on('countdown:tick', (timeData) => {
      renderRemainingRaceTime(timeData)
    })
}

enterLeaderBoard()