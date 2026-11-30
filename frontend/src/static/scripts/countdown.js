const socket = io()

const countdownDiv = document.createElement("div")
countdownDiv.textContent = "00:00:000"
document.body.append(countdownDiv)

socket.on('connect', () => {
    socket.emit('join_room', 'race-countdown')
})

socket.on('countdown:tick', (remaining) => {
    const ms = remaining % 1000
    const totalSeconds = Math.floor(remaining / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60

    countdownDiv.textContent =
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}:` +
        `${String(ms).padStart(3, "0")}`
})
