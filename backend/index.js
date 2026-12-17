const app = require('./app')
const config = require('./config')
const http = require('http')
const { initSocket } = require('./socket/index.js')
const { initRaceState } = require('./service/racePersist.js')


const startServer = async () => {
    //check if there are accesskeys set as env vars
    if (!config.checkAccessKeys()){
        process.exit(1)
    }
    config.duration()

    const server = http.createServer(app)
    //init socket server and routes
    initSocket(server)

    try {
        console.log("Starting server...")
        // some others init components with await
        await initRaceState()

        await config.connectRedis()

        server.listen(config.PORT, () => {
            console.log(`Started server on port ${config.PORT}`)
        })

    } catch(error) {
        console.error("Failed to start the server:", error)
        process.exit(1)
    }
}

startServer()
