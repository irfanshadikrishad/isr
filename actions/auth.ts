'use server'

import { clearSessionCookie } from '@/lib/session'
import { redirect } from 'next/navigation'

export async function logoutAction(): Promise<void> {
  await clearSessionCookie()
  redirect('/')
}
