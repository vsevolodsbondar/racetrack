const { getNextRaceInfo } = require('../service/nextRace.js')

function broadcastNextRaceInfo(io) {
  io.to('next-race').emit('next_race:updated', getNextRaceInfo())
  console.log("in broadcastNextRaceInfo")
}

function initNextRaceSocket(io,socket) {
  socket.emit('next_race:updated', getNextRaceInfo())

  socket.on('room:joined', (room) => {
    if (room !== 'next-race') return

    socket.emit('next_race:updated', getNextRaceInfo())
  })
}

module.exports = { initNextRaceSocket, broadcastNextRaceInfo }