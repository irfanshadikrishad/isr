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

/**
 * Verifies signature and expiry only (no database access).
 * @returns the user id (`sub`) or null if the token is missing, invalid or expired.
 */
export async function verify_session_jwt(
  token: string
): Promise<string | null> {
  if (!token || token.length > JWT_MAX_TOKEN_LENGTH) return null

  const key = secret_key()
  if (!key) return null // misconfigured: fail closed (treated as logged out)

  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] })
    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}
