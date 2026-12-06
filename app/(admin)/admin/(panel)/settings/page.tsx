import Settings2Factor from '@/components/admin/Settings2Factor'
import SettingsChangePassword from '@/components/admin/SettingsChangePassword'
import SettingsProfileInfo from '@/components/admin/SettingsProfileInfo'
import SectionHeader from '@/components/shared/SectionHeader'
import { requireUser } from '@/lib/dal'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings | Panel' }

export default async function SettingsPage() {
  await requireUser()

  return (
    <section>
      <SectionHeader title='Settings' />
      <section className='mt-4 grid w-full grid-cols-1 gap-4 lg:grid-cols-3'>
        <SettingsProfileInfo />
        <SettingsChangePassword />
        <Settings2Factor />
      </section>
    </section>
  )
}
