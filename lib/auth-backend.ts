import { User } from '@/types/user'
import 'server-only'

const REQUEST_TIMEOUT_MS = 5_000
const MAX_TOKEN_LENGTH = 4_096 // reject absurd input before it leaves the server

/** Thrown for failures that are NOT "this token is invalid" (outage, timeout, bad response). */
export class AuthBackendError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AuthBackendError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Maps the backend's `admin` object to the User shape, validating the essentials. */
function toUser(admin: unknown): User | null {
  if (!isRecord(admin)) return null

  const id = admin._id ?? admin.id
  if (typeof id !== 'string' || id.length === 0) return null
  if (typeof admin.email !== 'string') return null

  // Narrow DTO: only pass what the UI needs. Never forward tokens or hashes.
  return {
    _id: id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    mail: admin.mail,
    twoFactorEnabled: admin.twoFactorEnabled,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  } as User // tighten once your User type is known
}

/**
 * Verifies a session token against the auth backend.
 *
 * @returns the user, or `null` if the token is missing, invalid or expired.
 * @throws AuthBackendError on timeouts, network errors, 5xx or malformed responses,
 *         so an outage is not mistaken for a logged-out user.
 */
export async function fetchUserByToken(token: string): Promise<User | null> {
  if (!token || token.length > MAX_TOKEN_LENGTH) return null

  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  if (!baseUrl) {
    throw new AuthBackendError('NEXT_PUBLIC_API_URL is not configured')
  }

  let response: Response
  try {
    response = await fetch(new URL('/api/auth', baseUrl), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
      cache: 'no-store', // per-user data must never be cached
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    // Never log the token itself
    throw new AuthBackendError(
      error instanceof Error
        ? `Auth request failed: ${error.name}`
        : 'Auth request failed'
    )
  }

  // Invalid / expired / unknown token → logged out
  if (response.status >= 400 && response.status < 500) return null
  if (!response.ok) {
    throw new AuthBackendError(`Auth backend responded ${response.status}`)
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new AuthBackendError('Auth backend returned invalid JSON')
  }

  if (!isRecord(body)) {
    throw new AuthBackendError('Auth backend returned an unexpected payload')
  }

  return toUser(body.admin)
}
