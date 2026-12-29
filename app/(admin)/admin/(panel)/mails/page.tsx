import ReceivedEmails from '@/components/admin/ReceivedEmails'
import SectionHeader from '@/components/shared/SectionHeader'
import { requireUser } from '@/lib/dal'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mails | Panel' }

export default async function MailsPage() {
  await requireUser()

  return (
    <section>
      <SectionHeader title='Mails' />
      <ReceivedEmails />
    </section>
  )
}
