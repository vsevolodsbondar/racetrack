const { CACHING_TTL } = require('../config.js')
const validateKeys = require("../helper/keyValidation.js")
const authHandler = require('express').Router()
const redisCaching = require('../service/redisCaching.js')

authHandler.get('/:accessRoute', async (request, response) => {
    const { accessRoute } = request.params
    const cookieName = `session_${accessRoute}`
    const sessionId = request.cookies?.[cookieName]

    if (!sessionId) {
        return response.sendStatus(401)
    }

    const isValid = await redisCaching.checkSessionForRoute(sessionId, accessRoute)

    if (!isValid) {
        return response.sendStatus(401)
    }

    return response.sendStatus(204)
})

authHandler.post('/:accessRoute', async (request, response) => {
    if (!request.body || !request.body.accessKey) {
        return response.status(400).json({
            error: "Access key is required."
        })
    }

    const { accessRoute } = request.params
    const accessKey = request.body.accessKey

    try{
        if (!validateKeys(accessKey,accessRoute)) {
            await authRandWait()

            return response.status(401).json({error: "Wrong accessKey."})
        } 

        const redisSessionId = await redisCaching.makeSessionForRoute(accessRoute)
        
        response.cookie(`session_${accessRoute}`, redisSessionId, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: CACHING_TTL * 1000, //takes ms
            path: `/`
        })

        return response.sendStatus(204)
    
    } catch (error) {
        response.status(500).json({error: 'Server error.'})
    }
})

const authRandWait = () => new Promise((resolve) => setTimeout(resolve, getRandomArbitrary()))

function getRandomArbitrary() {
  return Math.random() * 500
}

module.exports = authHandler