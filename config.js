require('dotenv').config()

module.exports = {
  port:             process.env.PORT             || 6379,
  password:         process.env.PASSWORD         || null,
  snapshotInterval: process.env.SNAPSHOT_INTERVAL || 60000,
  aofEnabled:       process.env.AOF_ENABLED === 'true',
  snapshotFile:     'snapshot.json',
  aofFile:          'aof.log',
}
