const net = require('net')

const client = net.createConnection({ port: 6379 }, () => {
  console.log('Connected to server\n')
})

const commands = [
  'AUTH mypassword',

  // strings
  'SET name John',
  'GET name',
  'SET age 25',
  'GET age',
  'EXISTS name',
  'EXISTS ghost',

  // expiry
  'EXPIRE age 5',
  'TTL age',
  'PERSIST age',
  'TTL age',

  // lists
  'LPUSH cart apple',
  'LPUSH cart banana',
  'RPUSH cart mango',
  'LRANGE cart 0 -1',
  'LLEN cart',
  'LPOP cart',
  'LRANGE cart 0 -1',

  // hashes
  'HSET user name Alice',
  'HSET user age 30',
  'HGET user name',
  'HGETALL user',
  'HEXISTS user age',
  'HDEL user age',
  'HGETALL user',

  // sets
  'SADD fruits apple',
  'SADD fruits banana',
  'SADD fruits apple',
  'SMEMBERS fruits',
  'SISMEMBER fruits apple',
  'SCARD fruits',
  'SREM fruits banana',
  'SMEMBERS fruits',

  // keys + flush
  'KEYS',
  'DEL name',
  'EXISTS name',
  'FLUSHALL',
  'KEYS',

  'QUIT'
]

let i = 0

function sendNext() {
  if (i >= commands.length) return
  const cmd = commands[i++]
  console.log(`> ${cmd}`)
  client.write(cmd + '\n')
}

client.on('data', (data) => {
  console.log(data.toString().trim())
  console.log()
  setTimeout(sendNext, 100)
})

client.on('end', () => {
  console.log('Done!')
  process.exit(0)
})

client.on('error', (err) => {
  console.error('Error:', err.message)
  process.exit(1)
})

setTimeout(sendNext, 200)