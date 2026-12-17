//-----
const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = process.env.PORT || 4000
const SERVER_URL = process.env.SERVER_URL || ''

const html = fs
    .readFileSync(path.join(__dirname, 'index.html'), 'utf8')
    .replace('__SERVER_URL__', SERVER_URL)

http.createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    response.end(html)
}).listen(PORT, () => {
    console.log(`Simulator: http://localhost:${PORT}`)
    console.log(`Racetrack server: ${SERVER_URL || 'same host, port 8080'}`)
})
