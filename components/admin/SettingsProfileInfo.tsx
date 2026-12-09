'use client'
import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { SessionUser } from '@/types/user'
import { UserCircle } from 'lucide-react'
import { useState } from 'react'

export default function SettingsProfileInfo({ user }: { user: SessionUser }) {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const has_changed = name !== user.name || email !== user.email

  async function update_profile() {
    try {
      const req = await fetch('/api/admin/profile/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email }),
      })
      const res = await req.json()
      if (req.status === 200) {
        console.log(res)
      } else {
        console.log(res)
      }
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div className='bg-background border-foreground-lite/10 rounded-md border-1 p-4'>
      <h2 className='text-primary flex items-center gap-2'>
        <UserCircle size={20} /> Profile Information
      </h2>
      <hr className='text-foreground-lite/10 mt-4' />
      <div className='mt-3 space-y-2'>
        <Input
          label='name'
          type='text'
          defaultValue={name}
          onChange={(e) => {
            setName(e.target.value)
          }}
        />
        <Input
          label='email'
          type='email'
          defaultValue={email}
          onChange={(e) => {
            setEmail(e.target.value)
          }}
        />
        <Button
          title='Update'
          variant='secondary'
          type='submit'
          disabled={!has_changed}
          onClick={() => {
            update_profile()
          }}
        />
      </div>
    </div>
  )
}
