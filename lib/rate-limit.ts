import {
  RATE_LIMIT_MAX_ATTEMPTS,
  RATE_LIMIT_MAX_TRACKED_KEYS,
  RATE_LIMIT_WINDOW_MS,
} from '@/utils/constants'
import 'server-only'

type Entry = { count: number; resetAt: number }
const attempts = new Map<string, Entry>()

function prune(now: number): void {
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key)
  }
}

/** Counts one attempt. Returns ok=false once the limit is exceeded. */
export function checkRateLimit(key: string): {
  ok: boolean
  retryAfterSec: number
} {
  const now = Date.now()
  if (attempts.size > RATE_LIMIT_MAX_TRACKED_KEYS) prune(now)

  const entry = attempts.get(key)
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return { ok: true, retryAfterSec: 0 }
  }

  entry.count += 1
  if (entry.count > RATE_LIMIT_MAX_ATTEMPTS) {
    return { ok: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) }
  }
  return { ok: true, retryAfterSec: 0 }
}

export function resetRateLimit(key: string): void {
  attempts.delete(key)
}
