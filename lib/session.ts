import { SESSION_COOKIE, SESSION_MAX_AGE } from '@/utils/constants'
import { cookies } from 'next/headers'
import 'server-only'

const TWO_FACTOR_COOKIE = 'two_factor_challenge'

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}

export async function getSessionToken(): Promise<string | null> {
  const store = await cookies()
  return store.get(SESSION_COOKIE)?.value ?? null
}

export async function setTwoFactorChallengeCookie(
  token: string,
  max_age: number
): Promise<void> {
  const store = await cookies()
  store.set(TWO_FACTOR_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: max_age,
  })
}

export async function getTwoFactorChallengeToken(): Promise<string | null> {
  const store = await cookies()
  return store.get(TWO_FACTOR_COOKIE)?.value ?? null
}

export async function clearTwoFactorChallengeCookie(): Promise<void> {
  const store = await cookies()
  store.delete(TWO_FACTOR_COOKIE)
}
