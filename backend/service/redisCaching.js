const {redisClient, CACHING_TTL} = require('../config.js')
const { v4: uuidv4 } = require('uuid')

// write to redis with expiration date
async function makeSessionForRoute(accessRoute){
    const sessionData = {
        accessRoute: accessRoute,
        createdAt: Date.now()
    }
    const sessionId = uuidv4()

    await redisClient.set(
        `session:${sessionId}`,
        JSON.stringify(sessionData),
        {
            EX: CACHING_TTL
        }
    )

    return sessionId
}

// comparing waht is cached with what was given to the func
async function checkSessionForRoute(sessionId, accessRoute) {
    const session = await redisClient.get(`session:${sessionId}`)

    if (!session) {
        return false
    }

    const sessionData = JSON.parse(session)

    // console.log('Expected route:', accessRoute)
    // console.log('Stored route:', sessionData.accessRoute)

    return sessionData.accessRoute === accessRoute
}

module.exports = {
    makeSessionForRoute,
    checkSessionForRoute
}