'use server'

import {
  createTwoFactorChallenge,
  readTwoFactorChallenge,
  revokeSession,
  startSession,
  TWO_FACTOR_CHALLENGE_MAX_AGE,
  verifyCredentials,
  verifyTwoFactorCode,
} from '@/lib/auth-backend'
import { validateLogin, type LoginState } from '@/lib/definitions'
import {
  checkRateLimit,
  checkTwoFactorRateLimit,
  getClientIp,
  resetRateLimit,
} from '@/lib/rate-limit'
import {
  clearSessionCookie,
  clearTwoFactorChallengeCookie,
  getSessionToken,
  getTwoFactorChallengeToken,
  setSessionCookie,
  setTwoFactorChallengeCookie,
} from '@/lib/session'
import { ADMIN_HOME } from '@/utils/constants'
import { Logger } from '@irfanshadikrishad/logger'
import { redirect } from 'next/navigation'

const log = Logger.child('actions').child('auth')
const GENERIC_ERROR = 'Something went wrong. Please try again.'
const CODE_PATTERN = /^\d{6}$/

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  // the form carries a verification code
  if (formData.has('code')) return verifyTwoFactorStep(formData)

  // email + password
  const parsed = validateLogin(formData)
  if (!parsed.ok) {
    return { errors: parsed.errors, values: { email: parsed.email } }
  }
  const { email, password } = parsed

  const ip = await getClientIp()
  const limitKey = `${ip}:${email}`
  const limit = checkRateLimit(limitKey)
  if (!limit.ok) {
    return {
      message: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`,
      values: { email },
    }
  }

  let credentials: { id: string; twoFactorEnabled: boolean } | null
  try {
    credentials = await verifyCredentials(email, password)
  } catch {
    return { message: GENERIC_ERROR, values: { email } }
  }

  if (!credentials) {
    return { message: 'Invalid email or password.', values: { email } }
  }

  resetRateLimit(limitKey)

  try {
    // 2FA enabled: no session yet, only a short-lived challenge
    if (credentials.twoFactorEnabled) {
      const challenge = await createTwoFactorChallenge(credentials.id)
      await setTwoFactorChallengeCookie(challenge, TWO_FACTOR_CHALLENGE_MAX_AGE)
      return { requiresTwoFactor: true, values: { email } }
    }

    // No 2FA: same behaviour as before
    await setSessionCookie(await startSession(credentials.id))
  } catch {
    return { message: GENERIC_ERROR, values: { email } }
  }

  redirect(ADMIN_HOME)
}

async function verifyTwoFactorStep(formData: FormData): Promise<LoginState> {
  const back_to_login = (message: string): LoginState => ({
    message,
    requiresTwoFactor: false,
  })

  let user_id: string | null
  try {
    const challenge = await getTwoFactorChallengeToken()
    user_id = challenge ? await readTwoFactorChallenge(challenge) : null
  } catch {
    return back_to_login(GENERIC_ERROR)
  }

  // Missing, tampered or expired: back to the password step
  if (!user_id) {
    await clearTwoFactorChallengeCookie()
    log.INFO('Expired token')
    return back_to_login('Verification expired. Please log in again.')
  }

  const raw = formData.get('code')
  const code = typeof raw === 'string' ? raw.trim() : ''
  if (!CODE_PATTERN.test(code)) {
    return { message: 'Enter the 6-digit code.', requiresTwoFactor: true }
  }

  // Per IP, plus a per-user backstop. Only reset on success, so requesting a
  // new challenge never gives fresh attempts
  const limit = await checkTwoFactorRateLimit('two_factor', user_id)
  if (!limit.ok) {
    await clearTwoFactorChallengeCookie()
    return back_to_login(
      `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`
    )
  }

  try {
    if (!(await verifyTwoFactorCode(user_id, code))) {
      return { message: 'Invalid code. Try again.', requiresTwoFactor: true }
    }
    await setSessionCookie(await startSession(user_id))
  } catch {
    return { message: GENERIC_ERROR, requiresTwoFactor: true }
  }

  limit.reset()
  await clearTwoFactorChallengeCookie()
  redirect(ADMIN_HOME)
}

export async function logoutAction(): Promise<void> {
  try {
    const token = await getSessionToken()
    if (token) await revokeSession(token)
  } catch (error) {
    // Still log this browser out; the token stays valid server-side until it
    // expires, so this must be noticed in the logs
    log.ERROR('[logout] could not revoke session', error)
  }
  await clearSessionCookie()
  await clearTwoFactorChallengeCookie()
  redirect('/')
}
