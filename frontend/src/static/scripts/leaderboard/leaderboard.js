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
      renderRemainingRaceTime(data.activeRaceInfo)
      renderFlags(data.activeRaceInfo)
    })

    socket.on('countdown:tick', (remain) => {
    const ms = remain % 1000
    const totalSec = Math.floor(remain / 1000)
    const min = Math.floor(totalSec / 60)
    const sec = totalSec % 60

    countdownDiv.textContent =
        `${String(min).padStart(2, "0")}:` +
        `${String(sec).padStart(2, "0")}:` +
        `${String(ms).padStart(3, "0")}`
    })

}

enterLeaderBoard()