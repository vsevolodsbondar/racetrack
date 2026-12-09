const { Server } = require('socket.io')
const { initFrontDeskSocket } = require('./frontDeskSocket')
const { initRaceControlSocket } = require('./raceControlSocket')
const { initRaceFlagsSocket } = require('./raceFlagsSocket')
const { initLapLineTrackerSocket } = require('./lapLineTrackerSocket')
const { initLeaderBoardSocket } = require('./leaderBoardSocket')
const { initNextRaceSocket } = require('./nextRaceSocket')
const { startCountdownTimer } = require('./countdownSocket')

function initSocket(server) {
    const io = new Server(server)
    startCountdownTimer(io)

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id)

        socket.on('join_room', (room) => {
            socket.join(room)
            socket.emit('room:joined', room) // to immediately send some info on connection
        })

        initFrontDeskSocket(io, socket)
        initRaceControlSocket(io, socket)
        initRaceFlagsSocket(io, socket)
        initLapLineTrackerSocket(io, socket)
        initLeaderBoardSocket(io, socket)
        initNextRaceSocket(io, socket)
    })

    return io
}

module.exports = { initSocket }
