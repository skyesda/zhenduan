import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { dataDir } from '../config.mjs'

// Append-only ledger for every model call. Records carry hashes and codes,
// never interview text, so the trail can be reviewed without holding
// business content.
const file = join(dataDir, 'audit.jsonl')
const LIMIT = 120
let ring = null
function load() {
  if (ring) return ring
  ring = []
  try {
    const raw = readFileSync(file, 'utf8').slice(-262144)
    for (const line of raw.trim().split('\n').slice(-LIMIT)) {
      try {
        ring.push(JSON.parse(line))
      } catch {
        // Skip a partially written line after an unclean shutdown.
      }
    }
  } catch {
    // No ledger yet.
  }
  return ring
}
export function record(event) {
  const entry = { ts: new Date().toISOString(), ...event }
  const entries = load()
  entries.push(entry)
  if (entries.length > LIMIT) entries.shift()
  try {
    mkdirSync(dataDir, { recursive: true })
    if (existsSync(file) && statSync(file).size > 1048576) renameSync(file, file + '.1')
    appendFileSync(file, JSON.stringify(entry) + '\n', { mode: 0o600 })
  } catch {
    // A read-only disk must not block diagnosis; the in-memory ring remains.
  }
  return entry
}
export function recent(limit = 20) {
  return load().slice(-limit).reverse()
}
