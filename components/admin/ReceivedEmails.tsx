'use client'

import MailList from './MailList'

export default function ReceivedEmails() {
  return (
    <MailList
      endpoint='/api/mail/received'
      counterpart='from'
      empty_text='No emails received yet.'
    />
  )
}
