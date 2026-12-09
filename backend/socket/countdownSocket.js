const { isRunning, getRemaining } = require('../service/countdownTimer')
const { raceState } = require('../structs/raceState')
const { finishRace } = require('../service/raceControl')
const { broadcastRaceControlInfo } = require('./raceControlSocket')

// rooms that show the remaining time
const TIMER_ROOMS = ['race-countdown', 'race-control']

// One timer for the whole server: every 100 ms sends the remaining time
function startCountdownTimer(io) {
    setInterval(() => {
        try {
            if (!isRunning()) return

            const remaining = getRemaining()
            io.to(TIMER_ROOMS).emit('countdown:tick', remaining)

            if (remaining === 0) {
                finishRace()   // RUNNING -> FINISHING + Finish flag, ticks stop by themselves
                broadcastRaceControlInfo(io)
            }
        } catch (error) {
            console.error('Timer error:', error.message)
        }
    }, 100)
}

function initCountdownSocket(io, socket, app) {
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
}

module.exports = { startCountdownTimer, initCountdownSocket }
