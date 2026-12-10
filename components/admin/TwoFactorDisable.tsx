'use client'

import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { toaster_failed, toaster_info } from '@/lib/toaster'
import { ShieldOff } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

const CODE_LENGTH = 6
const CODE_REGEX = new RegExp(`^\\d{${CODE_LENGTH}}$`)

export default function TwoFactorDisable() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const lock = useRef(false)

  async function disable() {
    if (lock.current) return

    if (!CODE_REGEX.test(code)) {
      toaster_failed(`Enter the ${CODE_LENGTH}-digit code from your app.`)
      return
    }

    lock.current = true
    setSubmitting(true)

    try {
      const req = await fetch('/api/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: code }),
        cache: 'no-store',
      })
      const res = await req.json().catch(() => null)
      const server_message =
        typeof res?.message === 'string' ? res.message : null

      if (req.ok) {
        setCode('')
        toaster_info('Two-factor authentication disabled.')
        router.refresh()
        return
      }

      switch (req.status) {
        case 401:
          setCode('')
          toaster_failed('Invalid code. Check your app and try again.')
          break
        case 409:
          router.refresh()
          toaster_failed(
            server_message ?? 'Two-factor state changed. Try again.'
          )
          break
        case 429:
          toaster_failed('Too many attempts. Please wait and try again.')
          break
        default:
          setCode('')
          toaster_failed(server_message ?? 'Could not disable 2fa. Try again.')
      }
    } catch {
      toaster_failed('Network error. Try again.')
    } finally {
      lock.current = false
      setSubmitting(false)
    }
  }

  return (
    <main className='space-y-2'>
      <Input
        label='verification-code'
        type='number'
        placeholder='123456'
        maxLength={CODE_LENGTH}
        required
        value={code}
        onChange={(e) => {
          setCode(e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))
        }}
      />
      <Button
        title={submitting ? 'Disabling...' : 'Disable 2fa'}
        variant='secondary'
        icon={ShieldOff}
        onClick={disable}
        disabled={code === ''}
      />
    </main>
  )
}
