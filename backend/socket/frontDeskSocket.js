const {
  registerDriver,
  deleteDriver,
  registerNewRace,
  registerCurrentRace,
  getCurrentInfo,
  TEMPstartNextQueueRace
} = require('../service/frontDesk.js')
const lapLineTrackerService = require('../service/lapLineTracker.js')
const leaderBoardService = require('../service/leaderBoard.js')
const { broadcastRaceControlInfo } = require('./raceControlSocket')

function initFrontDeskSocket(io, socket) {
  const broadcastInfo = () => {
    io.to('front-desk').emit('current_info:updated', getCurrentInfo())
    broadcastRaceControlInfo(io) // race queue changed -> Race Control shows the new next race
  }

  const broadcastLapLineTrackerInfo = () => {
    io.to('lap-line-tracker').emit('current_info:updated', lapLineTrackerService.getActiveRaceInfo())
  }
  const broadcastLeaderboardInfo = () => {
    io.to('leaderboard').emit('leaderboard_info:updated', leaderBoardService.getLeaderboardInfo())
  }

  socket.emit('current_info:updated', getCurrentInfo())

  socket.on('room:joined', (room) => {
    if (room !== 'front-desk') return

    socket.emit('current_info:updated', getCurrentInfo())
  })

  socket.on('front_desk:new_race_pressed', () => {
    console.log(registerNewRace())
    broadcastInfo()
  })

  socket.on('front_desk:register_race_pressed', () => {
    registerCurrentRace()
    broadcastInfo()
  })

  socket.on('front_desk:racer_registration_pressed', ({ carNumber, name }) => {
    console.log(registerDriver(Number(carNumber), name))
    broadcastInfo()
  })

  socket.on('front_desk:racer_deletion_pressed', ({ carNumber }) => {
    console.log(deleteDriver(Number(carNumber)))
    broadcastInfo()
  })

  socket.on('front_desk:start_next_race', () => {
    TEMPstartNextQueueRace()
    broadcastInfo()
    broadcastLapLineTrackerInfo()
    broadcastLeaderboardInfo()
  })

}

module.exports = { initFrontDeskSocket }
