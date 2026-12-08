const {
  getRaceControlInfo,
  startRace,
  setFlag,
  endSession
} = require('../service/raceControl.js')
const { getCurrentInfo } = require('../service/frontDesk.js')

// Sends the fresh state to every Race Control screen.
// Also used by the timer (socket/index.js) and by the Front Desk.
function broadcastRaceControlInfo(io) {
  io.to('race-control').emit('race_control:info_updated', getRaceControlInfo())
}

function initRaceControlSocket(io, socket, app) {
  // a new Race Control screen gets the current state right away
  socket.on('join_room', (room) => {
    if (room !== 'race-control') return

    socket.emit('race_control:info_updated', getRaceControlInfo())
  })

  // runs a command; on error sends the message only to the sender
  function handleCommand(command) {
    try {
      command()

      broadcastRaceControlInfo(io)
      // the race queue has changed, so the Front Desk must be updated too
      io.to('front-desk').emit('current_info:updated', getCurrentInfo())
    } catch (error) {
      socket.emit('race_control:error', error.message)
    }
  }

  socket.on('race_control:start_race', () => {
    handleCommand(() => startRace())
  })

  socket.on('race_control:set_flag', (flag) => {
    handleCommand(() => setFlag(flag))
  })

  socket.on('race_control:end_session', () => {
    handleCommand(() => endSession())
  })
}

module.exports = { initRaceControlSocket, broadcastRaceControlInfo }
