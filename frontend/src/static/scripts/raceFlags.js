const socket = io()

socket.on('connect', () => {
    socket.emit('join_room', 'race-flags')
})

//-----
socket.on('race_flags:updated', (flag) => {
    document.body.className = flag
})

const fullscreenButton = document.getElementById('fullscreen')

fullscreenButton.addEventListener('click', () => {
    document.documentElement.requestFullscreen()
})

document.addEventListener('fullscreenchange', () => {
    fullscreenButton.hidden = document.fullscreenElement !== null
})
