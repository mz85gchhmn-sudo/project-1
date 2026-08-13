const { setKey, getKey, deleteKey, existsKey, getAllKeys, flushAll, setExpiry, getTTL, persistKey } = require('../store')
const { appendAOF } = require('../persistence')

function handleString(args) {
  const cmd = args[0].toUpperCase()

  if (cmd === 'SET') {
    if (args.length < 3) return '-ERR wrong number of arguments'
    setKey(args[1], args[2])
    appendAOF(args.join(' '))
    return '+OK'
  }

  if (cmd === 'GET') {
    if (args.length < 2) return '-ERR wrong number of arguments'
    const val = getKey(args[1])
    return val !== null ? `+${val}` : '$-1'
  }

  if (cmd === 'DEL') {
    if (args.length < 2) return '-ERR wrong number of arguments'
    const existed = existsKey(args[1])
    deleteKey(args[1])
    appendAOF(args.join(' '))
    return `:${existed ? 1 : 0}`
  }

  if (cmd === 'EXISTS') {
    if (args.length < 2) return '-ERR wrong number of arguments'
    return `:${existsKey(args[1]) ? 1 : 0}`
  }

  if (cmd === 'KEYS') {
    const keys = getAllKeys()
    if (keys.length === 0) return '*0'
    return `*${keys.length}\n` + keys.map(k => `+${k}`).join('\n')
  }

  if (cmd === 'FLUSHALL') {
    flushAll()
    appendAOF('FLUSHALL')
    return '+OK'
  }

  if (cmd === 'EXPIRE') {
    if (args.length < 3) return '-ERR wrong number of arguments'
    const result = setExpiry(args[1], parseInt(args[2]))
    appendAOF(args.join(' '))
    return `:${result ? 1 : 0}`
  }

  if (cmd === 'TTL') {
    if (args.length < 2) return '-ERR wrong number of arguments'
    return `:${getTTL(args[1])}`
  }

  if (cmd === 'PERSIST') {
    if (args.length < 2) return '-ERR wrong number of arguments'
    return `:${persistKey(args[1]) ? 1 : 0}`
  }

  return '-ERR unknown command'
}

module.exports = { handleString }
