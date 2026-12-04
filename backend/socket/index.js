const { Server } = require('socket.io')
const { initFrontDeskSocket } = require('./frontDeskSocket')
const { initRaceControlSocket } = require('./raceControlSocket')
const { initRaceFlagsSocket } = require('./raceFlagsSocket')
const { initLapLineTrackerSocket } = require('./lapLineTrackerSocket')
const { initLeaderBoardSocket } = require('./leaderBoardSocket')
const { initNextRaceSocket } = require('./nextRaceSocket')
const { isRunning, getRemaining } = require('../service/countdownTimer')
const { raceState } = require('../structs/raceState')

function initSocket(server, app) {
    const io = new Server(server)

    if (app) {
        app.set('io', io)
    }

    // TIMER WITH 1 SEC TICKRATE
    setInterval(() => {
        try {
            if (!isRunning()) return

            const remaining = getRemaining()
            io.to('race-countdown').emit('countdown:tick', remaining)

            if (remaining === 0) {
                raceState.initiateRaceEnd()   // RUNNING -> FINISHING, ticks stop by themselves
                // REMEMBER TO SET RACE FLAG TO FINISH
            }
        } catch (error) {
            console.error('Timer error:', error.message)
        }
    }, 100)

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id)

        //TO START THE TIMER INSERT THIS INTO CONSOLE IN BROWSER: socket.emit('countdown:test_start')
        socket.on('countdown:test_start', () => {
            try {
                if (!raceState.currentRace) raceState.initiateNewRace()
                const race = raceState.currentRace
                if (race.drivers.size === 0) race.addDriverToRace(1, 'Test')
                race.startRace(60000)
            } catch (error) {
                console.log('test start failed:', error.message)
            }
        })

        socket.on('join_room', (room) => {
            socket.join(room)
            socket.emit('room:joined', room) // to immediately send some info on connection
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
