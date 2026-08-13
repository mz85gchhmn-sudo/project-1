const { store, setKey } = require('../store')
const { appendAOF } = require('../persistence')

function getSet(key) {
  const entry = store.get(key)
  if (!entry) return new Set()
  if (entry.type !== 'set') throw new Error('WRONGTYPE operation against a key holding the wrong kind of value')
  return new Set(entry.value)
}

function handleSet(args) {
  const cmd = args[0].toUpperCase()

  try {
    if (cmd === 'SADD') {
      if (args.length < 3) return '-ERR wrong number of arguments'
      const set     = getSet(args[1])
      const existed = set.has(args[2])
      set.add(args[2])
      setKey(args[1], Array.from(set), 'set')
      appendAOF(args.join(' '))
      return `:${existed ? 0 : 1}`
    }

    if (cmd === 'SREM') {
      if (args.length < 3) return '-ERR wrong number of arguments'
      const set     = getSet(args[1])
      const existed = set.has(args[2])
      set.delete(args[2])
      setKey(args[1], Array.from(set), 'set')
      appendAOF(args.join(' '))
      return `:${existed ? 1 : 0}`
    }

    if (cmd === 'SMEMBERS') {
      if (args.length < 2) return '-ERR wrong number of arguments'
      const members = Array.from(getSet(args[1]))
      if (members.length === 0) return '*0'
      return `*${members.length}\n` + members.map(m => `+${m}`).join('\n')
    }

    if (cmd === 'SISMEMBER') {
      if (args.length < 3) return '-ERR wrong number of arguments'
      return `:${getSet(args[1]).has(args[2]) ? 1 : 0}`
    }

    if (cmd === 'SCARD') {
      if (args.length < 2) return '-ERR wrong number of arguments'
      return `:${getSet(args[1]).size}`
    }

  } catch (err) {
    return `-ERR ${err.message}`
  }

  return '-ERR unknown command'
}

module.exports = { handleSet }
