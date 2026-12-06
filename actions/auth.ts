'use server'

import { authenticateUser } from '@/lib/auth-backend'
import { validateLogin, type LoginState } from '@/lib/definitions'
import { checkRateLimit, resetRateLimit } from '@/lib/rate-limit'
import { clearSessionCookie, setSessionCookie } from '@/lib/session'
import { ADMIN_HOME } from '@/utils/constants'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = validateLogin(formData)
  if (!parsed.ok) {
    return { errors: parsed.errors, values: { email: parsed.email } }
  }
  const { email, password } = parsed

  const forwarded = (await headers()).get('x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim() || 'unknown'
  const limitKey = `${ip}:${email}`
  const limit = checkRateLimit(limitKey)
  if (!limit.ok) {
    return {
      message: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`,
      values: { email },
    }
  }

  let token: string | null
  try {
    token = await authenticateUser(email, password)
  } catch {
    return {
      message: 'Something went wrong. Please try again.',
      values: { email },
    }
  }

  if (!token) {
    return { message: 'Invalid email or password.', values: { email } }
  }

  resetRateLimit(limitKey)
  await setSessionCookie(token)
  redirect(ADMIN_HOME)
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie()
  redirect('/')
}
