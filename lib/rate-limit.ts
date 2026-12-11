import {
  RATE_LIMIT_MAX_ATTEMPTS,
  RATE_LIMIT_MAX_TRACKED_KEYS,
  RATE_LIMIT_WINDOW_MS,
  TWO_FACTOR_MAX_ATTEMPTS_PER_USER,
} from '@/utils/constants'
import { headers } from 'next/headers'
import 'server-only'

type Entry = { count: number; resetAt: number }
const attempts = new Map<string, Entry>()

function prune(now: number): void {
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key)
  }
}

/** Counts one attempt. Returns ok=false once the limit is exceeded. */
export function checkRateLimit(
  key: string,
  max_attempts: number = RATE_LIMIT_MAX_ATTEMPTS
): {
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
  if (entry.count > max_attempts) {
    return { ok: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) }
  }
  return { ok: true, retryAfterSec: 0 }
}

export function resetRateLimit(key: string): void {
  attempts.delete(key)
}

/**
 * Client IP from the first x-forwarded-for entry (same rule the login uses).
 * Only trustworthy if the reverse proxy overwrites the header.
 */
export async function getClientIp(): Promise<string> {
  const forwarded = (await headers()).get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || 'unknown'
}

/**
 * Limits 2FA code guesses per IP, plus a higher per-user backstop.
 * - 'two_factor': guesses against the active secret (login step + disable)
 * - 'two_factor_setup': guesses against a pending secret (enabling)
 * Call reset() after a correct code.
 */
export async function checkTwoFactorRateLimit(
  scope: 'two_factor' | 'two_factor_setup',
  user_id: string
): Promise<{ ok: boolean; retryAfterSec: number; reset: () => void }> {
  const ip_key = `${scope}:ip:${await getClientIp()}`
  const user_key = `${scope}:user:${user_id}`
  const reset = () => {
    resetRateLimit(ip_key)
    resetRateLimit(user_key)
  }

  // IP first: a blocked IP never consumes the user's budget
  const by_ip = checkRateLimit(ip_key)
  if (!by_ip.ok) return { ...by_ip, reset }

  const by_user = checkRateLimit(user_key, TWO_FACTOR_MAX_ATTEMPTS_PER_USER)
  return { ...by_user, reset }
}
