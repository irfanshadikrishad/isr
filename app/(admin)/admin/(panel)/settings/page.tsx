import SectionHeader from '@/components/shared/SectionHeader'
import { requireUser } from '@/lib/dal'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  await requireUser()

  return (
    <section>
      <SectionHeader title='Settings' />
    </section>
  )
}
