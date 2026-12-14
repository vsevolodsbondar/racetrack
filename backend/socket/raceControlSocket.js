const {
  getRaceControlInfo,
  startRace,
  setFlag,
  endSession
} = require('../service/raceControl.js')
const { getCurrentInfo } = require('../service/frontDesk.js')
const { persistRaceState } = require('../service/raceState.js')
const { broadcastNextRaceInfo } = require(`./nextRaceSocket.js`)

// Sends RELEVANT STATE to race control page.
function broadcastRaceControlInfo(io) {
  io.to('race-control').emit('race_control:info_updated', getRaceControlInfo())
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

      broadcastRaceControlInfo(io)
      //race queue changed so frontdesk must be updated too
      io.to('front-desk').emit('current_info:updated', getCurrentInfo())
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

module.exports = { initRaceControlSocket, broadcastRaceControlInfo }
