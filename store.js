class MinHeap {
  constructor() {
    this.heap = []
  }

  parentIdx(i) { return Math.floor((i - 1) / 2) }
  leftIdx(i)   { return 2 * i + 1 }
  rightIdx(i)  { return 2 * i + 2 }

  isSmaller(i, j) {
    return this.heap[i][0] < this.heap[j][0]
  }

  swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]]
  }

  insert(timestamp, key) {
    this.heap.push([timestamp, key])
    let i = this.heap.length - 1
    while (i > 0 && this.isSmaller(i, this.parentIdx(i))) {
      this.swap(i, this.parentIdx(i))
      i = this.parentIdx(i)
    }
  }

  extractMin() {
    if (this.heap.length === 0) return null
    if (this.heap.length === 1) return this.heap.pop()
    const min = this.heap[0]
    this.heap[0] = this.heap.pop()
    let i = 0
    while (true) {
      let smallest = i
      const l = this.leftIdx(i)
      const r = this.rightIdx(i)
      if (l < this.heap.length && this.isSmaller(l, smallest)) smallest = l
      if (r < this.heap.length && this.isSmaller(r, smallest)) smallest = r
      if (smallest === i) break
      this.swap(i, smallest)
      i = smallest
    }
    return min
  }

  peek() { return this.heap[0] || null }
  size() { return this.heap.length }
}

const store  = new Map()
const expiry = new Map()
const heap   = new MinHeap()

function setKey(key, value, type = 'string') {
  store.set(key, { value, type })
}

function getKey(key) {
  if (isExpired(key)) { deleteKey(key); return null }
  const entry = store.get(key)
  return entry ? entry.value : null
}

function deleteKey(key) {
  store.delete(key)
  expiry.delete(key)
}

function existsKey(key) {
  if (isExpired(key)) { deleteKey(key); return false }
  return store.has(key)
}

function getAllKeys() {
  const result = []
  for (const key of store.keys()) {
    if (!isExpired(key)) result.push(key)
    else deleteKey(key)
  }
  return result
}

function flushAll() {
  store.clear()
  expiry.clear()
  heap.heap = []
}

function setExpiry(key, seconds) {
  if (!store.has(key)) return false
  const timestamp = Date.now() + seconds * 1000
  expiry.set(key, timestamp)
  heap.insert(timestamp, key)
  return true
}

function getTTL(key) {
  if (!store.has(key)) return -2
  if (!expiry.has(key)) return -1
  const timeLeft = expiry.get(key) - Date.now()
  if (timeLeft <= 0) { deleteKey(key); return -2 }
  return Math.ceil(timeLeft / 1000)
}

function persistKey(key) {
  if (!store.has(key)) return false
  if (!expiry.has(key)) return false
  expiry.delete(key)
  return true
}

function isExpired(key) {
  if (!expiry.has(key)) return false
  return Date.now() > expiry.get(key)
}

function startExpiryChecker() {
  setInterval(() => {
    const now = Date.now()
    while (heap.size() > 0) {
      const top = heap.peek()
      if (!top || top[0] > now) break
      const [timestamp, key] = heap.extractMin()
      if (!expiry.has(key)) continue
      if (expiry.get(key) !== timestamp) continue
      store.delete(key)
      expiry.delete(key)
    }
  }, 1000)
}

module.exports = {
  setKey, getKey, deleteKey, existsKey, getAllKeys, flushAll,
  setExpiry, getTTL, persistKey, startExpiryChecker,
  store, expiry,
}
