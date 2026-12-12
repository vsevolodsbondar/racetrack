const {
    registerLineCrossing,
    getActiveRaceInfo
} = require('../service/lapLineTracker.js')
const { persistRaceState } = require('../service/raceState.js')
const leaderBoardService = require('../service/leaderBoard.js')


function initLapLineTrackerSocket(io, socket) {
    const broadcastInfo = () => {
      io.to('lap-line-tracker').emit('lap_line_tracker:updated', getActiveRaceInfo())
    }

    const broadcastLeaderboardInfo = () => {
      io.to('leaderboard').emit('leaderboard_info:updated', leaderBoardService.getLeaderboardInfo())
    }

    socket.emit('lap_line_tracker:updated', getActiveRaceInfo())

    socket.on('room:joined', (room) => {
      if (room !== 'lap-line-tracker') return

      socket.emit('lap_line_tracker:updated', getActiveRaceInfo())
    })

    socket.on('lap_line_tracker:line_crossed', async ({ carNumber } = {}, ack) => {
      const result = registerLineCrossing(Number(carNumber))
      await persistRaceState()

      if (result.ok) {
        broadcastInfo()
        broadcastLeaderboardInfo()
      }

      if (typeof ack === 'function') {
        ack(result)
      }
    })
}

module.exports = { initLapLineTrackerSocket }