import SectionHeader from '@/components/shared/SectionHeader'
import { requireUser } from '@/lib/dal'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mails' }

export default async function MailsPage() {
  await requireUser()

  return (
    <section>
      <SectionHeader title='Mails' />
    </section>
  )
}
