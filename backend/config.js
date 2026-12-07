require('dotenv').config()
const { createClient } = require('redis')

//some config that was exported from .env file like secrets or config

const PORT = process.env.PORT
const RECEPTIONIST_KEY = process.env.RECEPTIONIST_KEY
const OBSERVER_KEY = process.env.OBSERVER_KEY
const SAFETY_KEY = process.env.SAFETY_KEY
const REDIS_URL = process.env.REDIS_URL
const CACHING_TTL = Number(process.env.CACHING_TTL)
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

const redisClient = createClient({
    url: process.env.REDIS_URL 
})

redisClient.on('error', (err) => {
    console.error('Redis Client Error', err)
})

async function connectRedis() {
    if (!redisClient.isOpen) {
        await redisClient.connect()
        console.log("Redis client is running!")
    } else {
        console.log("Redis client is already running!")
    }
}

module.exports = {
    PORT,
    SAFETY_KEY,
    OBSERVER_KEY,
    RECEPTIONIST_KEY,
    RACE_DURATION, 
    REDIS_URL,
    CACHING_TTL,
    checkAccessKeys,
    duration,
    redisClient,
    connectRedis
}
