import { connect_database } from '@/lib/database'
import User from '@/models/User'

export type ProfileUpdate = { name: string; email: string }

export type UpdateProfileResult =
  { ok: true } | { ok: false; reason: 'email_taken' | 'not_found' }

function is_duplicate_key_error(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === 11000
  )
}

// Only the two whitelisted fields are ever written, and only for the id that comes
// from the verified session. Nothing from the client decides which document is updated.
// Race-safe email uniqueness REQUIRES a unique index on `email` in the User schema.
export async function update_profile(
  user_id: string,
  data: ProfileUpdate
): Promise<UpdateProfileResult> {
  await connect_database()

  try {
    const updated = await User.findByIdAndUpdate(
      user_id,
      { $set: { name: data.name, email: data.email } },
      { runValidators: true }
    )
      .select('_id')
      .lean()

    return updated ? { ok: true } : { ok: false, reason: 'not_found' }
  } catch (error) {
    if (is_duplicate_key_error(error))
      return { ok: false, reason: 'email_taken' }
    throw error
  }
}
