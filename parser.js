const { handleString } = require('./commands/strings')
const { handleList }   = require('./commands/lists')
const { handleHash }   = require('./commands/hashes')
const { handleSet }    = require('./commands/sets')

const STRING_CMDS = ['SET','GET','DEL','EXISTS','KEYS','FLUSHALL','EXPIRE','TTL','PERSIST']
const LIST_CMDS   = ['LPUSH','RPUSH','LPOP','RPOP','LRANGE','LLEN']
const HASH_CMDS   = ['HSET','HGET','HDEL','HGETALL','HEXISTS','HKEYS','HVALS']
const SET_CMDS    = ['SADD','SREM','SMEMBERS','SISMEMBER','SCARD']

function executeCommand(raw) {
  const args = raw.trim().split(' ').filter(a => a !== '')
  if (args.length === 0) return '-ERR empty command'

  const cmd = args[0].toUpperCase()

  if (STRING_CMDS.includes(cmd)) return handleString(args)
  if (LIST_CMDS.includes(cmd))   return handleList(args)
  if (HASH_CMDS.includes(cmd))   return handleHash(args)
  if (SET_CMDS.includes(cmd))    return handleSet(args)

  return `-ERR unknown command '${cmd}'`
}

module.exports = { executeCommand }
