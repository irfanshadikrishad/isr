export type User = {
  _id: string
  name: string
  email: string
  role: 'super' | 'manager' | 'author'
  mail?: string | null
  twoFactorEnabled: boolean
  createdAt: string
  updatedAt: string
}
