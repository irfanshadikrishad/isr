'use server'

import { requireUser } from '@/lib/dal'
import { update_profile } from '@/lib/profile'
import { revalidatePath } from 'next/cache'

const NAME_MAX = 80
const EMAIL_MAX = 254
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/

export type ProfileFormState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  errors?: { name?: string; email?: string }
  // Echoed back so the form (which React resets after an action) keeps what was typed.
  values?: { name: string; email: string }
}

// FormData entries can be File | string | null. Anything that isn't a string becomes ''.
function read_text(form_data: FormData, key: string): string {
  const value = form_data.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

export async function update_profile_action(
  _prev: ProfileFormState,
  form_data: FormData
): Promise<ProfileFormState> {
  // 1. Authenticate INSIDE the action. The page being protected is not enough:
  //    actions are reachable by anyone who can send the POST.
  const user = await requireUser()

  // 2. Read and validate only the fields we expect. Never spread form data into a write.
  const name = read_text(form_data, 'name')
  const email = read_text(form_data, 'email').toLowerCase()
  const values = { name, email }

  const errors: NonNullable<ProfileFormState['errors']> = {}

  if (!name) errors.name = 'Name is required.'
  else if (name.length > NAME_MAX)
    errors.name = `Name must be at most ${NAME_MAX} characters.`
  else if (CONTROL_CHARS.test(name))
    errors.name = 'Name contains invalid characters.'

  if (!email) errors.email = 'Email is required.'
  else if (email.length > EMAIL_MAX) errors.email = 'Email is too long.'
  else if (!EMAIL_PATTERN.test(email))
    errors.email = 'Enter a valid email address.'

  if (errors.name || errors.email) {
    return {
      status: 'error',
      message: 'Please fix the highlighted fields.',
      errors,
      values,
    }
  }

  // 3. Nothing to do? Skip the write.
  if (name === user.name && email === user.email?.toLowerCase()) {
    return { status: 'success', message: 'No changes to save.', values }
  }

  // 4. Write. The target id comes from the verified session, never from the client.
  try {
    const result = await update_profile(String(user._id), { name, email })

    if (!result.ok) {
      if (result.reason === 'email_taken') {
        return {
          status: 'error',
          message: 'Could not update profile.',
          errors: { email: 'This email is already in use.' },
          values,
        }
      }
      return { status: 'error', message: 'Could not update profile.', values }
    }
  } catch (error) {
    // Log details server-side only. Never send internals to the client.
    console.error('update_profile_action failed:', error)
    return {
      status: 'error',
      message: 'Something went wrong. Please try again.',
      values,
    }
  }

  // 5. Re-render the admin tree so the topbar name and the form show fresh data.
  revalidatePath('/admin', 'layout')

  return { status: 'success', message: 'Profile updated.', values }
}
