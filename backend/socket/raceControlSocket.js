const {
  getRaceControlInfo,
  startRace,
  setFlag,
  endSession
} = require('../service/raceControl.js')
const { getCurrentInfo } = require('../service/frontDesk.js')
const { getActiveRaceInfo } = require('../service/lapLineTracker.js')
const { getLeaderboardInfo } = require('../service/leaderBoard.js')
const { broadcastNextRaceInfo } = require(`./nextRaceSocket.js`)

// Sends RELEVANT STATE to race control page.
function broadcastRaceControlInfo(io) {
  io.to('race-control').emit('race_control:info_updated', getRaceControlInfo())
}

// share updataed info
function broadcastRaceUpdate(io) {
  broadcastRaceControlInfo(io)
  io.to('front-desk').emit('front_desk:updated', getCurrentInfo())
  io.to('lap-line-tracker').emit('lap_line_tracker:updated', getActiveRaceInfo())
  io.to('leaderboard').emit('leaderboard_info:updated', getLeaderboardInfo())
}

function initRaceControlSocket(io, socket) {
  // connect new screen to racecontrol
  socket.on('join_room', (room) => {
    if (room !== 'race-control') return

    socket.emit('race_control:info_updated', getRaceControlInfo())
  })

  // error gets sent only to sender
  function handleCommand(command) {
    try {
      command()
      broadcastRaceUpdate(io)
    } catch (error) {
      socket.emit('race_control:error', error.message)
    }
  }

  socket.on('race_control:start_race', () => {
    handleCommand(() => startRace())
    broadcastNextRaceInfo(io)
  })

  socket.on('race_control:set_flag', (flag) => {
    handleCommand(() => setFlag(flag))
  })

  socket.on('race_control:end_session', () => {
    handleCommand(() => endSession())
    broadcastNextRaceInfo(io)
  })
}

module.exports = { initRaceControlSocket, broadcastRaceControlInfo, broadcastRaceUpdate }
