import {
  createNextRaceView,
  renderNextRace,
} from './nextRaceView.js'

async function enterNextRace() {
    const socket = io()

    createNextRaceView()

    socket.on('connect', () => {
        console.log('Next race page connected on socket:', socket.id)
        socket.emit('join_room', 'next-race')
    })

    socket.on('next_race:updated', (data) => {
        renderNextRace(data.nextRaceInfo)
    })
}

enterNextRace()