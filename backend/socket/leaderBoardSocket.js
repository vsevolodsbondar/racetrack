const { getLeaderboardInfo,getLastRaceInfo } = require('../service/leaderBoard.js')

function broadcastLeaderboardInfo(io) {
  io.to('leaderboard').emit('leaderboard_info:updated', getLeaderboardInfo())
}

function initLeaderBoardSocket(io,socket) {
  socket.emit('leaderboard_info:updated', getLeaderboardInfo())

  socket.on('room:joined', (room) => {
    if (room !== 'leaderboard') return

    socket.emit('leaderboard_info:updated', getLeaderboardInfo())
  })
}

module.exports = { initLeaderBoardSocket, broadcastLeaderboardInfo }