import { verify_session_jwt } from '@/lib/jwt'
import { SESSION_COOKIE } from '@/utils/constants'
import { NextResponse, type NextRequest } from 'next/server'

const LOGIN_PATH = '/admin'
const ADMIN_HOME = '/admin/dashboard'

function redirect_to(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone()
  url.pathname = pathname
  url.search = ''
  return NextResponse.redirect(url)
}

/**
 * Returns a redirect response, or null to let the request continue.
 * - /admin (login) while logged in  → /admin/dashboard
 * - /admin/* (protected) while not  → /admin
 */
export async function admin_gate(
  request: NextRequest
): Promise<NextResponse | null> {
  const { pathname, searchParams } = request.nextUrl
  const is_login = pathname === LOGIN_PATH || pathname === `${LOGIN_PATH}/`
  const is_protected = !is_login && pathname.startsWith(`${LOGIN_PATH}/`)
  if (!is_login && !is_protected) return null

  const token = request.cookies.get(SESSION_COOKIE)?.value
  const has_valid_token = token
    ? (await verify_session_jwt(token)) !== null
    : false

  if (is_login) {
    // Never intercept the login form submission (a POST Server Action)
    if (request.method !== 'GET' && request.method !== 'HEAD') return null
    // A page just rejected this session; don't bounce back (breaks redirect loops)
    if (searchParams.has('session')) return null
    return has_valid_token ? redirect_to(request, ADMIN_HOME) : null
  }

  return has_valid_token ? null : redirect_to(request, LOGIN_PATH)
}
