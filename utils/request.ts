import { NextResponse } from 'next/server'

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
