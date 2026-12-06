'use client'

import { logoutAction } from '@/actions/auth'
import type { SessionUser } from '@/types/user'
import {
  createContext,
  use,
  useCallback,
  useContext,
  useMemo,
  useTransition,
  type ReactNode,
} from 'react'

interface AuthContextValue {
  userPromise: Promise<SessionUser | null>
  logout: () => void
  isPending: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

interface AuthProviderProps {
  userPromise: Promise<SessionUser | null>
  children: ReactNode
}

export const AuthProvider = ({ userPromise, children }: AuthProviderProps) => {
  const [isPending, startTransition] = useTransition()

  const logout = useCallback((): void => {
    startTransition(async () => {
      await logoutAction()
    })
  }, [])

  const value = useMemo(
    () => ({ userPromise, logout, isPending }),
    [userPromise, logout, isPending]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Suspends until the user resolves, so callers must render inside <Suspense>. */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  const user = use(context.userPromise)
  return { user, logout: context.logout, isPending: context.isPending }
}
