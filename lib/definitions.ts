export type LoginState =
  | {
      errors?: { email?: string; password?: string }
      message?: string
      values?: { email: string }
      requiresTwoFactor?: boolean
    }
  | undefined

const MAX_EMAIL_LENGTH = 254
const MAX_PASSWORD_LENGTH = 128
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type LoginValidation =
  | { ok: true; email: string; password: string }
  | { ok: false; email: string; errors: NonNullable<LoginState>['errors'] }

export function validateLogin(formData: FormData): LoginValidation {
  const rawEmail = formData.get('email')
  const rawPassword = formData.get('password')

  const email =
    typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : ''
  const password = typeof rawPassword === 'string' ? rawPassword : ''

  const errors: { email?: string; password?: string } = {}

  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!password || password.length > MAX_PASSWORD_LENGTH) {
    errors.password = 'Enter your password.'
  }

  if (errors.email || errors.password) return { ok: false, email, errors }
  return { ok: true, email, password }
}
