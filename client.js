const net      = require('net')
const readline = require('readline')
const config   = require('./config')

const client = net.createConnection({ port: config.port }, () => {
  console.log(`Connected to Redis Clone on port ${config.port}`)
  console.log('Type QUIT to exit.\n')
})

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: '> ' })

client.on('data',  (data) => { process.stdout.write(data.toString()); rl.prompt() })
client.on('end',   () => { console.log('Disconnected'); process.exit(0) })
client.on('error', (err) => { console.error('Connection error:', err.message); process.exit(1) })

rl.prompt()

rl.on('line', (line) => {
  const input = line.trim()
  if (!input) { rl.prompt(); return }
  client.write(input + '\n')
  if (input.toUpperCase() === 'QUIT') rl.close()
})

rl.on('close', () => process.exit(0))
