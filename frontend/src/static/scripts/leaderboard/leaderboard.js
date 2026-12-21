import authenticate from '../auth/auth.js'

import {
  createLeaderboardView,
  renderRaceInfo,
  renderFastestLaps,
  renderRemainingRaceTime,
  renderFlags,
} from './leaderboardView.js'

const fullscreenButton = document.getElementById('fullscreen')

fullscreenButton.addEventListener('click', () => {
    document.documentElement.requestFullscreen()
})

document.addEventListener('fullscreenchange', () => {
    fullscreenButton.hidden = document.fullscreenElement !== null
})

async function enterLeaderBoard() {
    const socket = io()

    createLeaderboardView()

    socket.on('connect', () => {
        console.log('leaderboard connected on socket:', socket.id)
        socket.emit('join_room', 'leaderboard')
    })

    socket.on('leaderboard_info:updated', (data) => {
      renderRaceInfo(data.raceInfo)
      renderFastestLaps(data.raceInfo)
      renderFlags(data.raceInfo)
      renderRemainingRaceTime()
    })

    socket.on('countdown:tick', (timeData) => {
      renderRemainingRaceTime(timeData)
    })
}

enterLeaderBoard()