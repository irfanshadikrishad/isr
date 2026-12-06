import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { requireUser } from '@/lib/dal'
import { CircleUserRound } from 'lucide-react'

export default async function SettingsProfileInfo() {
  const user = await requireUser()
  return (
    <section className='bg-background border-foreground-lite/10 rounded-md border-1 p-4'>
      <h2 className='text-primary flex items-center gap-2'>
        <CircleUserRound size={20} className='text-primary' /> Profile
        Information
      </h2>
      <hr className='text-foreground-lite/10 mt-4' />
      <div className='mt-4 space-y-2'>
        <Input
          label='name'
          type='text'
          defaultValue={user.name}
          autoComplete='off'
        />
        <Input
          label='email'
          type='email'
          defaultValue={user.email}
          autoComplete='off'
        />
        <Button title='Update Profile' variant='secondary' />
      </div>
    </section>
  )
}
