import { SESSION_COOKIE } from '@/utils/constants'
import { NextResponse, type NextRequest } from 'next/server'
import { admin_gate } from './lib/admin-gate'

export async function proxy(request: NextRequest) {
  const redirect_response = await admin_gate(request)
  if (redirect_response) return redirect_response

  const { pathname } = request.nextUrl

  if (pathname === '/admin' || pathname === '/admin/')
    return NextResponse.next()

  if (!request.cookies.get(SESSION_COOKIE)?.value) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
