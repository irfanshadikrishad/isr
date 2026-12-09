import { fetchUserByToken } from '@/lib/auth-backend'
import { getSessionToken } from '@/lib/session'
import { SessionUser } from '@/types/user'
import { redirect } from 'next/navigation'
import 'server-only'

/** Uncached: reads the cookie and verifies it against the backend. */
async function loadUser(): Promise<SessionUser | null> {
  const token = await getSessionToken()
  if (!token) return null
  return fetchUserByToken(token)
}

/**
 * For rendering UI. `use cache: private` lets it read cookies() and keeps
 * the result in the browser only, never on the server. Thrown errors are not cached.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  'use cache: private'
  return loadUser()
}

/**
 * For authorization: Server Actions, Route Handlers, protected pages.
 * Always fresh (never served from a cache).
 */
export async function requireUser(): Promise<SessionUser> {
  const user = await loadUser()
  if (!user) redirect('/')
  return user
}

/**
 * For Route Handlers: the verified user, or null (no redirect).
 * Throws AuthBackendError if the database or configuration fails.
 */
export async function getUserForRequest(): Promise<SessionUser | null> {
  return loadUser()
}
