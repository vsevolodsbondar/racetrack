const {
  regiserLineCrossing,
  getActiveRaceInfo
} = require('../service/lapLineTracker.js')
const leaderBoardService = require('../service/leaderBoard.js')

function initLapLineTrackerSocket(io,socket) {
  const broadcastInfo = () => {
    io.to('lap-line-tracker').emit('current_info:updated', getActiveRaceInfo())
  }
  const broadcastLeaderboardInfo = () => {
    io.to('leaderboard').emit('leaderboard_info:updated', leaderBoardService.getLeaderboardInfo())
  }

  socket.emit('current_info:updated', getActiveRaceInfo())

  socket.on('room:joined', (room) => {
    if (room !== 'lap-line-tracker') return

    socket.emit('current_info:updated', getActiveRaceInfo())
  })

  socket.on("lap_line_tracker:line_crossed", ({ carNumber } = {}) => {
    const parsedCarNumber = Number(carNumber)

    if (!Number.isInteger(parsedCarNumber) || parsedCarNumber < 1) {
      return
    }

    regiserLineCrossing(parsedCarNumber)
    broadcastInfo()
    broadcastLeaderboardInfo()
  })

}
module.exports = { initLapLineTrackerSocket }