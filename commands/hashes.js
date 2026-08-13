const { store, setKey } = require('../store')
const { appendAOF } = require('../persistence')

function getHash(key) {
  const entry = store.get(key)
  if (!entry) return {}
  if (entry.type !== 'hash') throw new Error('WRONGTYPE operation against a key holding the wrong kind of value')
  return entry.value
}

function handleHash(args) {
  const cmd = args[0].toUpperCase()

  try {
    if (cmd === 'HSET') {
      if (args.length < 4) return '-ERR wrong number of arguments'
      const hash = getHash(args[1])
      hash[args[2]] = args[3]
      setKey(args[1], hash, 'hash')
      appendAOF(args.join(' '))
      return '+OK'
    }

    if (cmd === 'HGET') {
      if (args.length < 3) return '-ERR wrong number of arguments'
      const val = getHash(args[1])[args[2]]
      return val !== undefined ? `+${val}` : '$-1'
    }

    if (cmd === 'HDEL') {
      if (args.length < 3) return '-ERR wrong number of arguments'
      const hash    = getHash(args[1])
      const existed = args[2] in hash
      delete hash[args[2]]
      setKey(args[1], hash, 'hash')
      appendAOF(args.join(' '))
      return `:${existed ? 1 : 0}`
    }

    if (cmd === 'HGETALL') {
      if (args.length < 2) return '-ERR wrong number of arguments'
      const entries = Object.entries(getHash(args[1])).flat()
      if (entries.length === 0) return '*0'
      return `*${entries.length}\n` + entries.map(e => `+${e}`).join('\n')
    }

    if (cmd === 'HEXISTS') {
      if (args.length < 3) return '-ERR wrong number of arguments'
      return `:${args[2] in getHash(args[1]) ? 1 : 0}`
    }

    if (cmd === 'HKEYS') {
      if (args.length < 2) return '-ERR wrong number of arguments'
      const keys = Object.keys(getHash(args[1]))
      if (keys.length === 0) return '*0'
      return `*${keys.length}\n` + keys.map(k => `+${k}`).join('\n')
    }

    if (cmd === 'HVALS') {
      if (args.length < 2) return '-ERR wrong number of arguments'
      const vals = Object.values(getHash(args[1]))
      if (vals.length === 0) return '*0'
      return `*${vals.length}\n` + vals.map(v => `+${v}`).join('\n')
    }

  } catch (err) {
    return `-ERR ${err.message}`
  }

  return '-ERR unknown command'
}

module.exports = { handleHash }
