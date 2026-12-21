const {
  registerDriver,
  deleteDriver,
  registerNewRace,
  registerCurrentRace,
  getCurrentInfo,
  cancelRace,
  moveRace,
  editPlannedRace
} = require('../service/frontDesk.js')
const { broadcastRaceControlInfo } = require('./raceControlSocket')
const { persistRaceState } = require('../service/racePersist.js')
const { broadcastNextRaceInfo } = require(`./nextRaceSocket.js`)

function broadcastFrontDeskInfo(io) {
  io.to('front-desk').emit('front_desk:updated', getCurrentInfo())
}

function initFrontDeskSocket(io, socket) {
  const broadcastInfo = () => {
    broadcastFrontDeskInfo(io)
    broadcastRaceControlInfo(io) // race queue changed -> Race Control shows the new next race
  }

  socket.emit('front_desk:updated', getCurrentInfo())

  socket.on('room:joined', (room) => {
    if (room !== 'front-desk') return

    socket.emit('front_desk:updated', getCurrentInfo())
  })

  socket.on('front_desk:new_race_pressed', async () => {
    registerNewRace()

    await persistRaceState()

    broadcastInfo()
  })

  socket.on('front_desk:register_race_pressed', async () => {
    registerCurrentRace()

    await persistRaceState()

    broadcastInfo()
    broadcastNextRaceInfo(io)
  })

  socket.on('front_desk:racer_registration_pressed', async ({ carNumber, name }) => {
    console.log(registerDriver(Number(carNumber), name))

    await persistRaceState()

    broadcastInfo()
  })

  socket.on('front_desk:racer_deletion_pressed', async ({ carNumber }) => {
    console.log(deleteDriver(Number(carNumber)))
    
    await persistRaceState()

    broadcastInfo()
  })

  socket.on('front_desk:race_cancel_pressed', async ({raceID}) => {
    cancelRace(raceID)

    await persistRaceState()

    broadcastInfo()
    broadcastNextRaceInfo(io)
  })

  socket.on('front_desk:race_move_pressed', async ({raceNumber, direction}) => {
    moveRace(raceNumber, direction)

    await persistRaceState()

    broadcastInfo()
  })

  socket.on('front_desk:race_edited', async({raceNumber, drivers}) => {
    editPlannedRace(raceNumber, drivers)
    
    await persistRaceState()

    broadcastInfo()
  })
}

module.exports = { initFrontDeskSocket, broadcastFrontDeskInfo }
