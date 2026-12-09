import { AuthBackendError, is_same_origin } from '@/lib/auth-backend'
import { getUserForRequest } from '@/lib/dal'
import { connect_database } from '@/lib/database'
import User from '@/models/User'
import {
  EMAIL_PATTERN,
  MAX_BODY_BYTES,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
} from '@/utils/constants'
import { NextResponse } from 'next/server'

function reply(message: string, status: number) {
  return NextResponse.json({ message }, { status })
}

export async function POST(request: Request) {
  // CSRF defense in depth
  if (!is_same_origin(request)) return reply('Forbidden', 403)

  // Authenticate: the identity comes from the verified token, never from the body
  let user
  try {
    user = await getUserForRequest()
  } catch (error) {
    if (error instanceof AuthBackendError)
      return reply('Service unavailable', 503)
    throw error
  }
  if (!user) return reply('Unauthorized', 401)

  // Parse a bounded JSON body
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return reply('Unsupported content type', 415)
  }
  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return reply('Payload too large', 413)

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return reply('Invalid JSON', 400)
  }
  if (typeof body !== 'object' || body === null)
    return reply('Invalid body', 400)

  // Validate. Any `id` sent by the client is ignored on purpose.
  const { name: raw_name, email: raw_email } = body as Record<string, unknown>
  const name = typeof raw_name === 'string' ? raw_name.trim() : ''
  const email =
    typeof raw_email === 'string' ? raw_email.trim().toLowerCase() : ''

  if (!name || name.length > MAX_NAME_LENGTH)
    return reply('Enter a valid name.', 400)
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return reply('Enter a valid email address.', 400)
  }

  // Update only whitelisted fields of the authenticated user
  try {
    await connect_database()
    const updated = await User.findByIdAndUpdate(
      user._id,
      { $set: { name, email } },
      { new: true, runValidators: true }
    ).lean()

    if (!updated) return reply('Not found', 404)
    return NextResponse.json(
      { name: updated.name, email: updated.email },
      { status: 200 }
    )
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      return reply('That email is already in use.', 409)
    }
    return reply('Something went wrong.', 500)
  }
}
