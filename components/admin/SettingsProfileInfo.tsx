'use client'

import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { toaster_promise } from '@/lib/toaster'
import { SessionUser } from '@/types/user'
import { UserCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, type SubmitEvent } from 'react'

/**
 * Resolves on success. Rejects with an Error whose message is safe to show,
 * because toaster_promise displays `error.message` in the toast.
 */
async function request_profile_update(
  name: string,
  email: string
): Promise<void> {
  let req: Response
  try {
    req = await fetch('/api/admin/profile/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email }),
    })
  } catch {
    throw new Error('Network error. Please try again.')
  }

  const res = await req.json().catch(() => null)
  if (!req.ok) {
    throw new Error(res?.message ?? 'Update failed. Please try again.')
  }
}

export default function SettingsProfileInfo({ user }: { user: SessionUser }) {
  const router = useRouter()
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [saving, setSaving] = useState(false)
  const has_changed =
    name.trim() !== user.name || email.trim().toLowerCase() !== user.email

  async function update_profile(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || !has_changed) return

    setSaving(true)
    const request = request_profile_update(name, email)
    toaster_promise(
      request,
      'Updating profile…',
      'Profile updated.',
      'Update failed. Please try again.'
    )

    try {
      await request
      router.refresh()
    } catch {
      // The toast already shows the error
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className='bg-background border-foreground-lite/10 rounded-md border-1 p-4'>
      <h2 className='text-primary flex items-center gap-2'>
        <UserCircle size={20} /> Profile Information
      </h2>
      <hr className='text-foreground-lite/10 mt-4' />
      <form onSubmit={update_profile} className='mt-3 space-y-2'>
        <Input
          label='name'
          type='text'
          name='name'
          autoComplete='name'
          maxLength={100}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          label='email'
          type='email'
          name='email'
          autoComplete='email'
          maxLength={254}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button
          title='Update'
          variant='secondary'
          type='submit'
          loading={saving}
          disabled={!has_changed}
        />
      </form>
    </div>
  )
}
