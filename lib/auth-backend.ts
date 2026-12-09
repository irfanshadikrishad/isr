import { connect_database } from '@/lib/database'
import User from '@/models/User'
import { SessionUser } from '@/types/user'
import {
  BCRYPT_COST,
  SESSION_MAX_AGE,
  SESSION_MIN_SECRET_LENGTH,
} from '@/utils/constants'
import bcrypt from 'bcryptjs'
import { jwtVerify, SignJWT } from 'jose'
import { isValidObjectId } from 'mongoose'
import { io } from 'next/cache'
import { NextResponse } from 'next/server'
import 'server-only'

export class AuthBackendError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AuthBackendError'
  }
}

function get_secret_key(): Uint8Array {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < SESSION_MIN_SECRET_LENGTH) {
    throw new AuthBackendError(
      'SESSION_MIN_SECRET_LENGTH is missing or too short'
    )
  }
  return new TextEncoder().encode(secret)
}

const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_COST)

async function verify_password(plain: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(plain, hash)
  } catch {
    return false
  }
}

async function sign_session_token(user_id: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user_id)
    .setIssuedAt(now)
    .setExpirationTime(now + SESSION_MAX_AGE)
    .sign(get_secret_key())
}

/**
 * Returns the user id from a valid, unexpired token, otherwise null.
 */
export async function read_session_token(
  token: string
): Promise<string | null> {
  // jwtVerify reads the current time to check `exp`. Keep that read out of the
  // prerender so it always runs at request time (no-op inside cache scopes).
  await io()

  try {
    const { payload } = await jwtVerify(token, get_secret_key(), {
      algorithms: ['HS256'],
    })
    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}

/**
 * Verifies user credentials directly against the database.
 * @returns a signed session token, or null if the credentials are wrong.
 * @throws AuthBackendError if the database or configuration fails.
 */
export async function authenticateUser(
  email: string,
  password: string
): Promise<string | null> {
  try {
    await connect_database()
    const user = await User.findOne({ email }).select('+password').lean()
    const hash =
      user && typeof user.password === 'string' ? user.password : DUMMY_HASH
    const valid = await verify_password(password, hash)

    if (!user || !valid) return null
    return await sign_session_token(String(user._id))
  } catch (error) {
    if (error instanceof AuthBackendError) throw error
    throw new AuthBackendError(
      error instanceof Error ? `Login failed: ${error.name}` : 'Login failed'
    )
  }
}

/**
 * Verifies a session token and loads the user it belongs to.
 * @returns the user, or null if the token is invalid/expired or the user no longer exists.
 * @throws AuthBackendError if the database or configuration fails.
 */
export async function fetchUserByToken(
  token: string
): Promise<SessionUser | null> {
  if (!token || token.length > 4_096) return null

  const user_id = await read_session_token(token)
  if (!user_id || !isValidObjectId(user_id)) return null

  try {
    await connect_database()
    const user = await User.findById(user_id).lean()
    if (!user) return null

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

/**
 * Route Handlers have no built-in CSRF protection, unlike Server Actions.
 * The SameSite=Lax cookie already blocks most cross-site POSTs; this is defense in depth.
 */
export function is_same_origin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

/**
 * Reuseable server response
 *
 * @example
 * reply('server unavailable', 500)
 */
export function reply(message: string, status: number) {
  return NextResponse.json({ message }, { status })
}
