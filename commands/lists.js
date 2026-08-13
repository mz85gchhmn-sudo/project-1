const { store, setKey } = require('../store')
const { appendAOF } = require('../persistence')

function getList(key) {
  const entry = store.get(key)
  if (!entry) return []
  if (entry.type !== 'list') throw new Error('WRONGTYPE operation against a key holding the wrong kind of value')
  return entry.value
}

function handleList(args) {
  const cmd = args[0].toUpperCase()

  try {
    if (cmd === 'LPUSH') {
      if (args.length < 3) return '-ERR wrong number of arguments'
      const list = getList(args[1])
      list.unshift(args[2])
      setKey(args[1], list, 'list')
      appendAOF(args.join(' '))
      return `:${list.length}`
    }

    if (cmd === 'RPUSH') {
      if (args.length < 3) return '-ERR wrong number of arguments'
      const list = getList(args[1])
      list.push(args[2])
      setKey(args[1], list, 'list')
      appendAOF(args.join(' '))
      return `:${list.length}`
    }

    if (cmd === 'LPOP') {
      if (args.length < 2) return '-ERR wrong number of arguments'
      const list = getList(args[1])
      if (list.length === 0) return '$-1'
      const val = list.shift()
      setKey(args[1], list, 'list')
      appendAOF(args.join(' '))
      return `+${val}`
    }

    if (cmd === 'RPOP') {
      if (args.length < 2) return '-ERR wrong number of arguments'
      const list = getList(args[1])
      if (list.length === 0) return '$-1'
      const val = list.pop()
      setKey(args[1], list, 'list')
      appendAOF(args.join(' '))
      return `+${val}`
    }

    if (cmd === 'LRANGE') {
      if (args.length < 4) return '-ERR wrong number of arguments'
      const list  = getList(args[1])
      let start   = parseInt(args[2])
      let end     = parseInt(args[3])
      if (end === -1) end = list.length - 1
      const slice = list.slice(start, end + 1)
      if (slice.length === 0) return '*0'
      return `*${slice.length}\n` + slice.map(v => `+${v}`).join('\n')
    }

    if (cmd === 'LLEN') {
      if (args.length < 2) return '-ERR wrong number of arguments'
      return `:${getList(args[1]).length}`
    }

  } catch (err) {
    return `-ERR ${err.message}`
  }

  return '-ERR unknown command'
}

module.exports = { handleList }
