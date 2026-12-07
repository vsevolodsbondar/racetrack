const {
  regiserLineCrossing,
  getActiveRaceInfo
} = require('../service/lapLineTracker.js')

function initLapLineTrackerSocket(io,socket) {
  const broadcastInfo = () => {
    io.to('lap-line-tracker').emit('current_info:updated', getActiveRaceInfo())
    console.log(getActiveRaceInfo())
  }

  socket.emit('current_info:updated', getActiveRaceInfo())

  socket.on('room:joined', (room) => {
    if (room !== 'lap-line-tracker') return

    socket.emit('current_info:updated', getActiveRaceInfo())
  })

  socket.on('', ({ carNumber}) => {
    console.log(regiserLineCrossing(Number(carNumber)))
    broadcastInfo()
  })

}
module.exports = { initLapLineTrackerSocket }