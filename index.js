const net    = require('net')
const config = require('./config')
const { startExpiryChecker }                              = require('./store')
const { loadSnapshot, replayAOF, startSnapshotInterval } = require('./persistence')
const { executeCommand }                                  = require('./parser')

loadSnapshot()
replayAOF(executeCommand)
startExpiryChecker()
startSnapshotInterval()

const server = net.createServer((socket) => {
  socket.isAuthenticated = config.password ? false : true

  socket.write('+Welcome to Redis Clone\n')

  socket.on('data', (data) => {
    const lines = data.toString().trim().split('\n')

    for (const line of lines) {
      const raw = line.trim()
      if (!raw) continue

      const args = raw.split(' ').filter(a => a !== '')
      const cmd  = args[0].toUpperCase()

      if (cmd === 'AUTH') {
        if (!config.password)          socket.write('-ERR no password set\n')
        else if (args[1] === config.password) { socket.isAuthenticated = true; socket.write('+OK\n') }
        else                           socket.write('-ERR invalid password\n')
        continue
      }

      if (!socket.isAuthenticated) {
        socket.write('-ERR please authenticate with AUTH\n')
        continue
      }

      if (cmd === 'QUIT') {
        socket.write('+Bye\n')
        socket.end()
        return
      }

      socket.write(executeCommand(raw) + '\n')
    }
  })

  socket.on('end',   () => console.log('client disconnected'))
  socket.on('error', (err) => console.error('socket error:', err.message))
})

server.listen(config.port, () => {
  console.log(`Redis clone running on port ${config.port}`)
})
