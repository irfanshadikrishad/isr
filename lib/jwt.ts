import {
  JWT_MAX_TOKEN_LENGTH,
  SESSION_MIN_SECRET_LENGTH,
} from '@/utils/constants'
import { jwtVerify } from 'jose'

function secret_key(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < SESSION_MIN_SECRET_LENGTH) return null
  return new TextEncoder().encode(secret)
}

export type SessionClaims = { sub: string; jti: string }

/**
 * Verifies signature and expiry only (no database access).
 * @returns the user id (`sub`) and session id (`jti`), or null if the token
 * is missing, invalid, expired or has no session id.
 */
export async function verify_session_claims(
  token: string
): Promise<SessionClaims | null> {
  if (!token || token.length > JWT_MAX_TOKEN_LENGTH) return null

  const key = secret_key()
  if (!key) return null // misconfigured: fail closed (treated as logged out)

  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] })
    if (typeof payload.sub !== 'string' || typeof payload.jti !== 'string') {
      return null
    }
    return { sub: payload.sub, jti: payload.jti }
  } catch {
    return null
  }
}

/**
 * Verifies signature and expiry only (no database access).
 * @returns the user id (`sub`) or null if the token is missing, invalid or expired.
 */
export async function verify_session_jwt(
  token: string
): Promise<string | null> {
  return (await verify_session_claims(token))?.sub ?? null
}
