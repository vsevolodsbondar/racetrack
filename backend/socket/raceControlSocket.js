const validateKeys = require('../helper/keyValidation.js')
const raceControl = require('../service/raceControl')

// Screens that must react to the race lifecycle
const RACE_STATE_ROOMS = ['race-control', 'race-flags', 'leader-board', 'next-race', 'race-countdown']

function broadcastRaceState(io) {
    io.to(RACE_STATE_ROOMS).emit('race:state', raceControl.getRaceInfo())
}

function initRaceControlSocket(io, socket, app) {
    // The client sends its access key in the socket handshake: io({ auth: { accessKey } })
    const isSafetyOfficial = () => {
        const key = socket.handshake.auth?.accessKey
        return Boolean(key) && validateKeys(key, 'race-control')
    }

    // role check -> service call -> ack to the sender -> broadcast the new state
    function command(eventName, serviceFn) {
        socket.on(eventName, (payload, ack) => {
            const reply = typeof ack === 'function' ? ack : () => {}

            if (!isSafetyOfficial()) return reply({ ok: false, error: 'Not authorized.' })

            try {
                serviceFn(payload)
                reply({ ok: true })
                broadcastRaceState(io)
            } catch (error) {
                reply({ ok: false, error: error.message })
            }
        })
    }

    command('race_control:start_race', () => raceControl.startRace())
    command('race_control:set_mode', ({ mode } = {}) => raceControl.setMode(mode))
    command('race_control:end_session', () => raceControl.endSession())

    // Public read: any screen asks for the current state right after it connects
    socket.on('race:get_state', (ack) => {
        if (typeof ack === 'function') ack(raceControl.getRaceInfo())
    })
}

module.exports = { initRaceControlSocket, broadcastRaceState }
