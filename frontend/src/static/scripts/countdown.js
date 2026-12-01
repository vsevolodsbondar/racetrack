const socket = io()

const countdownDiv = document.createElement("div")
countdownDiv.textContent = "00:00:000"
document.body.append(countdownDiv)

socket.on('connect', () => {
    socket.emit('join_room', 'race-countdown')
})

socket.on('countdown:tick', (remain) => {
    const ms = remain % 1000
    const totalSec = Math.floor(remain / 1000)
    const min = Math.floor(totalSec / 60)
    const sec = totalSec % 60

    countdownDiv.textContent =
        `${String(min).padStart(2, "0")}:` +
        `${String(sec).padStart(2, "0")}:` +
        `${String(ms).padStart(3, "0")}`
})
