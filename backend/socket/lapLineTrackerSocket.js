const {
    registerLineCrossing,
    getActiveRaceInfo
} = require('../service/lapLineTracker.js')
const { persistRaceState } = require('../service/raceState.js')
const { broadcastLeaderboardInfo } = require(`./leaderBoardSocket.js`)

//-----
function broadcastLapLineInfo(io) {
  io.to('lap-line-tracker').emit('lap_line_tracker:updated', getActiveRaceInfo())
}

function initLapLineTrackerSocket(io, socket) {
    socket.emit('lap_line_tracker:updated', getActiveRaceInfo())

    socket.on('room:joined', (room) => {
      if (room !== 'lap-line-tracker') return

      socket.emit('lap_line_tracker:updated', getActiveRaceInfo())
    })

    socket.on('lap_line_tracker:line_crossed', async ({ carNumber } = {}, ack) => {
      const result = registerLineCrossing(Number(carNumber))
      await persistRaceState()

      if (result.ok) {
        //-----
        broadcastLapLineInfo(io)
        broadcastLeaderboardInfo(io)
      }

      if (typeof ack === 'function') {
        ack(result)
      }
    })
}

module.exports = { initLapLineTrackerSocket, broadcastLapLineInfo }