import { connect_database } from '@/lib/database'
import { verify_session_claims, type SessionClaims } from '@/lib/jwt'
import Session from '@/models/Session'
import User from '@/models/User'
import { SessionUser } from '@/types/user'
import {
  BCRYPT_COST,
  JWT_MAX_TOKEN_LENGTH,
  SESSION_MAX_AGE,
  SESSION_MIN_SECRET_LENGTH,
} from '@/utils/constants'
import bcrypt from 'bcryptjs'
import { jwtVerify, SignJWT } from 'jose'
import { isValidObjectId } from 'mongoose'
import { io } from 'next/cache'
import { createHmac } from 'node:crypto'
import 'server-only'
import speakeasy from 'speakeasy'

export class AuthBackendError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AuthBackendError'
  }
}

/** How long the password step stays valid while the user enters their 2FA code. */
export const TWO_FACTOR_CHALLENGE_MAX_AGE = 5 * 60

function get_secret_key(): Uint8Array {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < SESSION_MIN_SECRET_LENGTH) {
    throw new AuthBackendError(
      'SESSION_MIN_SECRET_LENGTH is missing or too short'
    )
  }
  return new TextEncoder().encode(secret)
}

/**
 * Separate key for 2FA challenge tokens, derived from the session secret.
 * A challenge token can therefore never verify as a session token.
 */
function get_challenge_key(): Uint8Array {
  return new Uint8Array(
    createHmac('sha256', get_secret_key())
      .update('two-factor-challenge')
      .digest()
  )
}

const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_COST)

export async function encrypt_password(plain: string) {
  try {
    return bcrypt.hash(plain, BCRYPT_COST)
  } catch (error) {
    throw new Error(`${(error as Error).message}`)
  }
}

export async function verify_password(
  plain: string,
  hash: string
): Promise<boolean> {
  try {
    return await bcrypt.compare(plain, hash)
  } catch {
    return false
  }
}

async function sign_session_token(
  user_id: string,
  session_id: string,
  now: number
): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user_id)
    .setJti(session_id)
    .setIssuedAt(now)
    .setExpirationTime(now + SESSION_MAX_AGE)
    .sign(get_secret_key())
}

/**
 * Returns the session claims from a valid, unexpired token, otherwise null.
 * Signature and expiry only: use fetchUserByToken to also check revocation.
 */
export async function read_session_claims(
  token: string
): Promise<SessionClaims | null> {
  await io() // its for checking current time
  return verify_session_claims(token)
}

/**
 * Returns the user id from a valid, unexpired token, otherwise null.
 */
export async function read_session_token(
  token: string
): Promise<string | null> {
  return (await read_session_claims(token))?.sub ?? null
}

/**
 * Checks email + password only. No session is created here.
 * @returns the user id and whether 2FA is required, or null if the credentials are wrong.
 * @throws AuthBackendError if the database or configuration fails.
 */
export async function verifyCredentials(
  email: string,
  password: string
): Promise<{ id: string; twoFactorEnabled: boolean } | null> {
  try {
    await connect_database()
    const user = await User.findOne({ email }).select('+password').lean()
    const hash =
      user && typeof user.password === 'string' ? user.password : DUMMY_HASH
    const valid = await verify_password(password, hash)

    if (!user || !valid) return null
    return {
      id: String(user._id),
      twoFactorEnabled: Boolean(user.twoFactorEnabled),
    }
  } catch (error) {
    if (error instanceof AuthBackendError) throw error
    throw new AuthBackendError(
      error instanceof Error ? `Login failed: ${error.name}` : 'Login failed'
    )
  }
}

/**
 * Checks a 6-digit TOTP code against the user's active 2FA secret.
 * @returns false for a wrong code, or if the user has no active 2FA.
 * @throws AuthBackendError if the database or configuration fails.
 */
export async function verifyTwoFactorCode(
  user_id: string,
  code: string
): Promise<boolean> {
  if (!isValidObjectId(user_id) || !/^\d{6}$/.test(code)) return false

  try {
    await connect_database()
    const user = await User.findById(user_id).select('+twoFactorSecret').lean()
    const secret = user?.twoFactorSecret
    if (!user?.twoFactorEnabled || typeof secret !== 'string' || !secret) {
      return false
    }

    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token: code,
      window: 1, // ±30s clock drift
    })
  } catch (error) {
    throw new AuthBackendError(
      error instanceof Error
        ? `2FA verification failed: ${error.name}`
        : '2FA verification failed'
    )
  }
}

/**
 * Creates a server-side session record and returns the signed token for it.
 * Deleting the record (see revokeSession) invalidates the token immediately.
 * @throws AuthBackendError if the database or configuration fails.
 */
export async function startSession(user_id: string): Promise<string> {
  try {
    await connect_database()
    const now = Math.floor(Date.now() / 1000)
    const session = await Session.create({
      userId: user_id,
      expiresAt: new Date((now + SESSION_MAX_AGE) * 1000),
    })
    return await sign_session_token(user_id, String(session._id), now)
  } catch (error) {
    if (error instanceof AuthBackendError) throw error
    throw new AuthBackendError(
      error instanceof Error
        ? `Session start failed: ${error.name}`
        : 'Session start failed'
    )
  }
}

/**
 * Deletes the session record behind a token, so the token stops working
 * everywhere, even if it was copied. Expired or invalid tokens are a no-op.
 * @throws AuthBackendError if the database fails.
 */
export async function revokeSession(token: string): Promise<void> {
  const claims = await verify_session_claims(token)
  if (!claims || !isValidObjectId(claims.sub) || !isValidObjectId(claims.jti)) {
    return
  }

  try {
    await connect_database()
    await Session.deleteOne({ _id: claims.jti, userId: claims.sub })
  } catch (error) {
    throw new AuthBackendError(
      error instanceof Error
        ? `Session revoke failed: ${error.name}`
        : 'Session revoke failed'
    )
  }
}

/**
 * Signs a short-lived token proving the password step succeeded.
 * It is NOT a session: it only lets the holder submit a 2FA code.
 */
export async function createTwoFactorChallenge(
  user_id: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  return new SignJWT({ purpose: 'two_factor' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user_id)
    .setIssuedAt(now)
    .setExpirationTime(now + TWO_FACTOR_CHALLENGE_MAX_AGE)
    .sign(get_challenge_key())
}

/**
 * @returns the user id from a valid, unexpired challenge token, otherwise null.
 * @throws AuthBackendError if the configuration is invalid.
 */
export async function readTwoFactorChallenge(
  token: string
): Promise<string | null> {
  if (!token || token.length > JWT_MAX_TOKEN_LENGTH) return null

  const key = get_challenge_key()
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] })
    if (
      payload.purpose !== 'two_factor' ||
      typeof payload.sub !== 'string' ||
      !isValidObjectId(payload.sub)
    ) {
      return null
    }
    return payload.sub
  } catch {
    return null
  }
}

/**
 * Verifies a session token and loads the user it belongs to.
 * The token must also have a live, unrevoked session record.
 * @returns the user, or null if the token is invalid/expired/revoked or the user no longer exists.
 * @throws AuthBackendError if the database or configuration fails.
 */
export async function fetchUserByToken(
  token: string
): Promise<SessionUser | null> {
  if (!token || token.length > 4_096) return null

  const claims = await read_session_claims(token)
  if (!claims || !isValidObjectId(claims.sub) || !isValidObjectId(claims.jti)) {
    return null
  }

  try {
    await connect_database()
    const [user, session] = await Promise.all([
      User.findById(claims.sub).lean(),
      Session.exists({
        _id: claims.jti,
        userId: claims.sub,
        expiresAt: { $gt: new Date() },
      }),
    ])
    if (!user || !session) return null

    return {
      _id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      mail: user.mail ?? null,
      twoFactorEnabled: Boolean(user.twoFactorEnabled),
      createdAt: new Date(user.createdAt).toISOString(),
      updatedAt: new Date(user.updatedAt).toISOString(),
    } as SessionUser
  } catch (error) {
    throw new AuthBackendError(
      error instanceof Error
        ? `User lookup failed: ${error.name}`
        : 'User lookup failed'
    )
  }
}
