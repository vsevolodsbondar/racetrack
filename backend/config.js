require('dotenv').config()

//some config that was exported from .env file like secrets or config

const PORT = process.env.PORT
const RECEPTIONIST_KEY = process.env.RECEPTIONIST_KEY
const OBSERVER_KEY = process.env.OBSERVER_KEY
const SAFETY_KEY = process.env.SAFETY_KEY
let RACE_DURATION = 0


function checkAccessKeys() {
  const required = ['RECEPTIONIST_KEY', 'OBSERVER_KEY', 'SAFETY_KEY']
  const missing = required.filter((name) => !process.env[name])

  if (missing.length > 0) {
    console.error(`Missing access key: ${missing.join(', ')}\n`)
    return false
  }

  return true
}

function duration() {
  const isDev = process.argv.includes('--dev')
  if (isDev) {
    RACE_DURATION = 600000
  } else {
    RACE_DURATION = 60000
  }
}


module.exports = {
    PORT,
    SAFETY_KEY,
    OBSERVER_KEY,
    RECEPTIONIST_KEY,
    RACE_DURATION, 
    checkAccessKeys,
    duration
}
