'use client'

import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { toaster_failed, toaster_info } from '@/lib/toaster'
import { SessionUser } from '@/types/user'
import { Loader2, QrCode, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { use, useEffect, useRef, useState } from 'react'

const CODE_LENGTH = 6
const CODE_REGEX = new RegExp(`^\\d{${CODE_LENGTH}}$`)
const IMG_PX = 180

export default function TwoFactorEnable({
  user,
}: {
  user: Promise<SessionUser>
}) {
  const router = useRouter()
  const current_user = use(user)
  const [qr, setQr] = useState('')
  const [code, setCode] = useState('')
  const [enabled, setEnabled] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [verifying, setVerifying] = useState(false)

  // Synchronous locks: state updates are async, so rapid double-clicks could
  // otherwise fire duplicate requests before a state flag takes effect.
  const generate_lock = useRef(false)
  const verify_lock = useRef(false)
  const controller_ref = useRef<AbortController | null>(null)

  const is_enabled = current_user.twoFactorEnabled || enabled

  // Abort any in-flight generate request on unmount
  useEffect(() => {
    return () => controller_ref.current?.abort()
  }, [])

  async function generate() {
    if (generate_lock.current || verify_lock.current) return
    generate_lock.current = true
    setGenerating(true)

    const controller = new AbortController()
    controller_ref.current = controller

    try {
      const req = await fetch('/api/2fa/generate', {
        method: 'POST',
        signal: controller.signal,
        cache: 'no-store',
      })
      const res = await req.json().catch(() => null)
      if (controller.signal.aborted) return

      if (req.status === 409) {
        setQr('')
        router.refresh()
        return
      }

      if (!req.ok || typeof res?.qr !== 'string') {
        setQr('')
        toaster_failed('Could not generate the QR code. Try again.')
        return
      }

      setCode('')
      setQr(res.qr)
    } catch {
      if (controller.signal.aborted) return
      setQr('')
      toaster_failed('Network error. Try again.')
    } finally {
      generate_lock.current = false
      setGenerating(false)
    }
  }

  async function verify() {
    if (verify_lock.current || generate_lock.current) return

    if (!qr) {
      toaster_failed('Generate a QR code first.')
      return
    }
    if (!CODE_REGEX.test(code)) {
      toaster_failed(`Enter the ${CODE_LENGTH}-digit code from your app.`)
      return
    }

    verify_lock.current = true
    setVerifying(true)

    try {
      const req = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: code }),
        cache: 'no-store',
      })
      const res = await req.json().catch(() => null)

      if (req.ok) {
        setEnabled(true)
        setQr('')
        setCode('')
        toaster_info('Two-factor authentication enabled.')
        router.refresh()
        return
      }

      switch (req.status) {
        case 401:
          setCode('')
          toaster_failed('Invalid code. Check your app and try again.')
          break
        case 410:
          setCode('')
          setQr('')
          toaster_failed('Setup expired. Generate a new QR code.')
          break
        case 409:
          router.refresh()
          toaster_info('Two-factor authentication is already enabled.')
          break
        case 429:
          toaster_failed(
            typeof res?.message === 'string'
              ? res.message
              : 'Too many attempts. Please wait and try again.'
          )
          break
        default:
          toaster_failed(
            typeof res?.message === 'string'
              ? res.message
              : 'Verification failed. Try again.'
          )
      }
    } catch {
      toaster_failed('Network error. Try again.')
    } finally {
      verify_lock.current = false
      setVerifying(false)
    }
  }

  if (is_enabled) {
    return (
      <section className='flex items-center gap-2'>
        <ShieldCheck size={20} className='text-primary' />
        <p className='text-foreground-lite'>
          Two-factor authentication is enabled.
        </p>
      </section>
    )
  }

  return (
    <section className='flex flex-wrap items-start gap-4'>
      {/* Fixed-size box: placeholder, spinner and QR all live here, so nothing shifts */}
      <section
        className='bg-secondary border-foreground-lite/10 flex h-50 w-50 shrink-0 items-center justify-center rounded-md border-1'
        aria-busy={generating}
      >
        {qr ? (
          <Image
            src={qr}
            width={IMG_PX}
            height={IMG_PX}
            alt='2fa qr'
            loading='eager'
            draggable='false'
            className='rounded-md'
          />
        ) : generating ? (
          <Loader2
            size={30}
            className='text-primary animate-spin'
            aria-label='Generating QR code'
          />
        ) : (
          <QrCode
            size={48}
            className='text-foreground-lite/30'
            aria-hidden='true'
          />
        )}
      </section>

      <section className='space-y-2'>
        {qr ? (
          <>
            <Input
              type='text'
              label='verification-code'
              placeholder='123456'
              inputMode='numeric'
              pattern={`[0-9]{${CODE_LENGTH}}`}
              title={`Enter exactly ${CODE_LENGTH} digits`}
              autoComplete='one-time-code'
              minLength={CODE_LENGTH}
              maxLength={CODE_LENGTH}
              required
              value={code}
              // Digits only, max CODE_LENGTH: covers typing, pasting and autofill
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))
              }
            />
            <Button
              title={verifying ? 'Verifying...' : 'Enable 2fa'}
              variant='secondary'
              onClick={verify}
              disabled={code.length !== CODE_LENGTH}
              icon={ShieldCheck}
            />
          </>
        ) : (
          <Button
            title={generating ? 'Generating...' : 'Generate QR'}
            variant='secondary'
            onClick={generate}
            icon={QrCode}
          />
        )}
      </section>
    </section>
  )
}
