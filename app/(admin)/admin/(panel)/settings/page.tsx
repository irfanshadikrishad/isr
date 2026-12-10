import Settings2Factor from '@/components/admin/Settings2Factor'
import SettingsPassword from '@/components/admin/SettingsPassword'
import SettingsProfileInfo from '@/components/admin/SettingsProfileInfo'
import SectionHeader from '@/components/shared/SectionHeader'
import { requireUser } from '@/lib/dal'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings | Panel' }

export default async function SettingsPage() {
  const user = await requireUser()

  return (
    <section>
      <SectionHeader title='Settings' />
      <section className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-3'>
        <SettingsProfileInfo user={user} />
        <SettingsPassword />
        <Settings2Factor />
      </section>
    </section>
  )
}
