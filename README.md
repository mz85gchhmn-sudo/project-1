# Redis Clone (Node.js)

A Redis server clone built from scratch in Node.js using the raw `net` module — no external frameworks, no Express. Built for a hackathon.


## Features

- Custom TCP server (no Express, no HTTP layer)
- Simple AUTH with a password string
- Key-value store backed by two Maps (`store`, `expiry`) plus a MinHeap for efficient expiry tracking
- Persistence via snapshotting (JSON overwrite) and AOF (append-only file), both loaded automatically on startup
- Simple text protocol, with RESP support planned as a stretch goal


## Project Structure

```
.
├── store.js           # MinHeap + core Maps (store, expiry) and core functions
├── config.js           # Reads PORT, PASSWORD, and intervals from .env
├── persistence.js       # Snapshot + AOF persistence, loads data on startup
├── commands/
│   ├── strings.js       # SET, GET, DEL, EXISTS, KEYS, FLUSHALL
│   ├── lists.js         # LPUSH, RPUSH, LPOP, RPOP, LRANGE
│   ├── hashes.js         # HSET, HGET, HDEL, HGETALL
│   └── sets.js          # SADD, SREM, SMEMBERS, SISMEMBER
├── parser.js           # Routes incoming commands to the right handler
├── index.js            # TCP server entry point
└── client.js            # CLI client for connecting to the server
```

Note: some files above are still in progress — check the repo for current status.


## Requirements

- Node.js (v16 or later recommended)
- npm


## Setup

1. Clone the repository

   ```
   git clone <your-repo-url>
   cd <repo-folder>
   ```

2. Install dependencies

   ```
   npm install
   ```

3. Create a `.env` file in the project root

   ```
   PORT=6379
   PASSWORD=your_password_here
   ```

   Add any additional interval/config values your `config.js` expects.


## Running the Server

Start the server with:

```
node index.js
```

The server will load any existing snapshot/AOF data on startup, then start listening for TCP connections on the configured port.


## Connecting with the Client

In a separate terminal, run:

```
node client.js
```

Authenticate first if a password is set:

```
AUTH your_password_here
```

Then issue commands using the text protocol, for example:

```
SET name #name
GET name
DEL name
EXISTS name
KEYS *
FLUSHALL
```


## Persistence

Data is persisted two ways:

- Snapshot: the full in-memory state is periodically written out as a JSON file, overwriting the previous snapshot
- AOF: every write command is appended to a log file as it happens

On startup, the server rebuilds state from these files automatically.


## Notes

This project intentionally avoids external frameworks (Express, JWT, Zod) to keep the implementation close to how Redis itself works under the hood, using a raw TCP socket and a hand-rolled protocol.
