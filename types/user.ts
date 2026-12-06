import type { UserType } from '@/models/User'

export type SessionUser = {
  _id: string
  name: string
  email: string
  role: UserType['role']
  mail: string | null
  twoFactorEnabled: boolean
  createdAt: string
  updatedAt: string
}
