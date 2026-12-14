const { getRaceFlag } = require('../service/raceFlags.js')

//-----
function broadcastRaceFlag(io) {
  io.to('race-flags').emit('race_flags:updated', getRaceFlag())
}

function initRaceFlagsSocket(io, socket) {
  socket.on('join_room', (room) => {
    if (room !== 'race-flags') return

    socket.emit('race_flags:updated', getRaceFlag())
  })
}

module.exports = { initRaceFlagsSocket, broadcastRaceFlag }
