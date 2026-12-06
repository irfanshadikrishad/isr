import { requireUser } from '@/lib/dal'

export default async function AdminDashboard() {
  const user = await requireUser()
  return (
    <main>
      <h1>Welcom, {user.name}</h1>
    </main>
  )
}
