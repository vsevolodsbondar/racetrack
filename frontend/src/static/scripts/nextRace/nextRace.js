import {
  createNextRaceView,
  renderNextRace,
} from './nextRaceView.js'

const fullscreenButton = document.getElementById('fullscreen')

fullscreenButton.addEventListener('click', () => {
    document.documentElement.requestFullscreen()
})

document.addEventListener('fullscreenchange', () => {
    fullscreenButton.hidden = document.fullscreenElement !== null
})

async function enterNextRace() {
    const socket = io()

    createNextRaceView()

    socket.on('connect', () => {
        console.log('Next race page connected on socket:', socket.id)
        socket.emit('join_room', 'next-race')
    })

    socket.on('next_race:updated', (data) => {
        renderNextRace(data.nextRaceInfo, data.activeRaceEnded)
    })
}

enterNextRace()