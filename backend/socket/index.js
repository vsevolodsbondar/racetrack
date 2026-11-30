const { Server } = require('socket.io')
const { initFrontDeskSocket } = require('./frontDeskSocket')
const { initRaceControlSocket } = require('./raceControlSocket')
const { initRaceFlagsSocket } = require('./raceFlagsSocket')
const { initLapLineTrackerSocket } = require('./lapLineTrackerSocket')
const { initLeaderBoardSocket } = require('./leaderBoardSocket')
const { initNextRaceSocket } = require('./nextRaceSocket')
const { isRunning, getRemaining, stopTimer, startTimer } = require('../service/countdownTimer')
const { raceState } = require('../structs/raceState')

function initSocket(server, app) {
    const io = new Server(server)

    if (app) {
        app.set('io', io)
    }

    // CYCLE FOR TIMER
    setInterval(() => {
        if (!isRunning()) return

        const remaining = getRemaining()
        io.to('race-countdown').emit('countdown:tick', remaining)

        if (remaining === 0) {
          stopTimer()
          raceState.endRace() //timer expired -> end the race :)
        }
    }, 100)

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id)
      //TO TEST THE TIMER INSERT TO CONSOLE: socket.emit('countdown:test_start')
      socket.on('countdown:test_start', () => startTimer(60 * 1000))
      //==================================================================
        socket.on('join_room', (room) => {
            socket.join(room)
        })

        initFrontDeskSocket(io, socket, app)
        initRaceControlSocket(io, socket, app)
        initRaceFlagsSocket(io, socket, app)
        initLapLineTrackerSocket(io, socket, app)
        initLeaderBoardSocket(io, socket, app)
        initNextRaceSocket(io, socket, app)
    })

    return io
}

module.exports = { initSocket }
