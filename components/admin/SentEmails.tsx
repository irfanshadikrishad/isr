'use client'

import MailList from './MailList'

export default function SentEmails() {
  return (
    <MailList
      endpoint='/api/mail/sent'
      counterpart='to'
      empty_text='No emails sent yet.'
    />
  )
}
