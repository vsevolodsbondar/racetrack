const {
  getRaceControlInfo,
  startRace,
  setFlag,
  endSession
} = require('../service/raceControl.js')
const { getCurrentInfo } = require('../service/frontDesk.js')
const { persistRaceState } = require('../service/racePersist.js')
const { broadcastNextRaceInfo } = require(`./nextRaceSocket.js`)
const { broadcastLapLineInfo } = require('./lapLineTrackerSocket.js')
const { broadcastLeaderboardInfo } = require('./leaderBoardSocket.js')
const { broadcastRaceFlag } = require('./raceFlagsSocket.js')

// Sends RELEVANT STATE to race control page.
function broadcastRaceControlInfo(io) {
  io.to('race-control').emit('race_control:info_updated', getRaceControlInfo())
}

// share updataed info
function broadcastRaceUpdate(io) {
  broadcastRaceControlInfo(io)
  io.to('front-desk').emit('front_desk:updated', getCurrentInfo())
  broadcastLapLineInfo(io)
  broadcastLeaderboardInfo(io)
  broadcastRaceFlag(io)
}

function initRaceControlSocket(io, socket) {
  // connect new screen to racecontrol
  socket.on('join_room', (room) => {
    if (room !== 'race-control') return

    socket.emit('race_control:info_updated', getRaceControlInfo())
  })

  // error gets sent only to sender
  async function handleCommand(command) {
    try {
      command()
      await persistRaceState()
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

  // car crossed the lap line -> show which cars did not cross yet
  socket.on('lap_line_tracker:line_crossed', () => {
    //wait until socket registered line-crossing
    setTimeout(() => broadcastRaceControlInfo(io), 0)
  })
}

module.exports = { initRaceControlSocket, broadcastRaceControlInfo, broadcastRaceUpdate }
