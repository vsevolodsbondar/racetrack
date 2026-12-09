const { getLeaderboardInfo } = require('../service/leaderBoard.js')

function initLeaderBoardSocket(io,socket) {
  const broadcastInfo = () => {
    io.to('leaderboard').emit('leaderboard_info:updated', getLeaderboardInfo())
  }

  socket.emit('leaderboard_info:updated', getLeaderboardInfo())

  socket.on('room:joined', (room) => {
    if (room !== 'lap-line-tracker') return

    socket.emit('leaderboard_info:updated', getLeaderboardInfo())
  })

  socket.on("lap_line_tracker:line_crossed", ({ carNumber } = {}) => {
    const parsedCarNumber = Number(carNumber)

    if (!Number.isInteger(parsedCarNumber) || parsedCarNumber < 1) {
      return
    }
    broadcastInfo()
  })

}
module.exports = { initLeaderBoardSocket }