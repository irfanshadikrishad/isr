import SectionHeader from '@/components/shared/SectionHeader'
import ToasterTest from '@/components/shared/ToasterTest'
import { requireUser } from '@/lib/dal'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function AdminDashboard() {
  const user = await requireUser()

  return (
    <section>
      <SectionHeader id='dashboard' title={`Welcome, ${user.name ?? ''}`} />
      <ToasterTest />
    </section>
  )
}
