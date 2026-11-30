let endTime = null

function startTimer(ms) {
  endTime = Date.now() + ms
}

function stopTimer() {
  endTime = null
}

function isRunning() {
  return endTime !== null
}

function getRemaining() {
  return Math.max(0, endTime - Date.now())
}

module.exports = { startTimer, stopTimer, isRunning, getRemaining }
