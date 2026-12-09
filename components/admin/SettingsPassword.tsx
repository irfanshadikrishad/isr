'use client'
import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { toaster_failed, toaster_success } from '@/lib/toaster'
import { KeySquare } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SettingsPassword() {
  const router = useRouter()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const has_changed = currentPassword === '' && newPassword === ''

  async function update_password() {
    try {
      const req = await fetch('/api/admin/pwd/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cp: currentPassword, np: newPassword }),
      })
      const res = await req.json()
      if (req.status === 200) {
        toaster_success('Updated')
        setNewPassword('')
        setCurrentPassword('')
        router.refresh()
      } else {
        toaster_failed(res?.message ? res.message : 'Failed to update')
        console.log(res)
      }
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div className='bg-background border-foreground-lite/10 rounded-md border-1 p-4'>
      <h2 className='text-primary flex items-center gap-2'>
        <KeySquare size={20} /> Password Change
      </h2>
      <hr className='text-foreground-lite/10 mt-4' />
      <form className='mt-3 space-y-2'>
        <Input
          label='current-password'
          placeholder='******'
          required
          type='password'
          autoComplete='false'
          autoCorrect='false'
          autoFocus={false}
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value)
          }}
        />
        <Input
          label='new-password'
          placeholder='******'
          required
          type='password'
          autoComplete='false'
          autoCorrect='false'
          autoFocus={false}
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value)
          }}
        />
        <Button
          title='update'
          variant='secondary'
          disabled={has_changed}
          onClick={() => {
            update_password()
          }}
        />
      </form>
    </div>
  )
}
