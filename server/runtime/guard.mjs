// Per-provider concurrency limit and circuit breaker. Deterministic and
// process-local: an unhealthy endpoint stops receiving calls instead of
// multiplying retries, and in-flight work is capped so one user cannot
// exhaust the machine.
const MAX_INFLIGHT = 2
const THRESHOLD = 3
const COOLDOWN = 30000
const inflight = new Map()
const failures = new Map()
const opened = new Map()

export function acquire(id) {
  const active = inflight.get(id) || 0
  if (active >= MAX_INFLIGHT) return null
  inflight.set(id, active + 1)
  let released = false
  return () => {
    if (released) return
    released = true
    inflight.set(id, Math.max(0, (inflight.get(id) || 1) - 1))
  }
}
export function check(id) {
  const at = opened.get(id)
  if (!at) return { ok: true }
  const left = COOLDOWN - (Date.now() - at)
  if (left > 0) return { ok: false, retryAfterMs: left }
  opened.delete(id)
  failures.set(id, 0)
  return { ok: true, probe: true }
}
export function success(id) {
  failures.set(id, 0)
  opened.delete(id)
}
export function failure(id) {
  const count = (failures.get(id) || 0) + 1
  if (count >= THRESHOLD) {
    opened.set(id, Date.now())
    failures.set(id, 0)
  } else failures.set(id, count)
}
export function breakerState(id) {
  const at = id ? opened.get(id) : null
  if (at) return { state: 'open', retryAfterMs: Math.max(0, COOLDOWN - (Date.now() - at)) }
  const count = (id && failures.get(id)) || 0
  return count ? { state: 'degraded', failures: count } : { state: 'closed' }
}
export function resetAll() {
  inflight.clear()
  failures.clear()
  opened.clear()
}
