const fs     = require('fs')
const config = require('./config')
const { store, expiry } = require('./store')

function saveSnapshot() {
  try {
    const data     = { store: Object.fromEntries(store), expiry: Object.fromEntries(expiry) }
    const tempFile = config.snapshotFile + '.tmp'
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2))
    fs.renameSync(tempFile, config.snapshotFile)
    console.log(`[snapshot] saved ${store.size} keys`)
  } catch (err) {
    console.error('[snapshot] save failed:', err.message)
  }
}

function loadSnapshot() {
  try {
    if (!fs.existsSync(config.snapshotFile)) return console.log('[snapshot] starting fresh')
    const data = JSON.parse(fs.readFileSync(config.snapshotFile, 'utf8'))
    for (const [key, entry] of Object.entries(data.store || {})) store.set(key, entry)
    for (const [key, ts] of Object.entries(data.expiry || {})) expiry.set(key, ts)
    console.log(`[snapshot] loaded ${store.size} keys`)
  } catch (err) {
    console.error('[snapshot] load failed:', err.message)
  }
}

function appendAOF(command) {
  if (!config.aofEnabled) return
  try {
    fs.appendFileSync(config.aofFile, command + '\n')
  } catch (err) {
    console.error('[aof] append failed:', err.message)
  }
}

function replayAOF(executeCommand) {
  try {
    if (!fs.existsSync(config.aofFile)) return console.log('[aof] no aof file, skipping')
    const lines = fs.readFileSync(config.aofFile, 'utf8').split('\n').filter(l => l.trim())
    console.log(`[aof] replaying ${lines.length} commands`)
    for (const line of lines) {
      try { executeCommand(line) } catch (err) { console.error(`[aof] failed: ${line}`) }
    }
    console.log('[aof] replay complete')
  } catch (err) {
    console.error('[aof] replay failed:', err.message)
  }
}

function startSnapshotInterval() {
  setInterval(saveSnapshot, config.snapshotInterval)
  console.log(`[snapshot] auto-save every ${config.snapshotInterval / 1000}s`)
}

module.exports = { saveSnapshot, loadSnapshot, appendAOF, replayAOF, startSnapshotInterval }
