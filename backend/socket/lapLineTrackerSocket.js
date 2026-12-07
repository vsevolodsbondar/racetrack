const {
  regiserLineCrossing,
  getCurrentInfo
} = require('../service/lapLineTracker.js')

function initLapLineTrackerSocket(io,socket) {
  const broadcastInfo = () => {
    io.to('lap-line-tracker').emit('current_info:updated', getCurrentInfo())
    console.log(getCurrentInfo())
  }

  socket.emit('current_info:updated', getCurrentInfo())

  socket.on('room:joined', (room) => {
    if (room !== 'lap-line-tracker') return

    socket.emit('current_info:updated', getCurrentInfo())
  })

  socket.on('', ({ carNumber}) => {
    console.log(regiserLineCrossing(Number(carNumber)))
    broadcastInfo()
  })

}
module.exports = { initLapLineTrackerSocket }