const { isRunning, getRemaining } = require('../service/countdownTimer')
const { finishRace } = require('../service/raceControl')
const { broadcastRaceControlInfo } = require('./raceControlSocket')

// rooms that show the remaining time
const TIMER_ROOMS = ['race-countdown', 'race-control', 'leaderboard']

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

module.exports = { startCountdownTimer }
