import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { KeySquare } from 'lucide-react'

export default function SettingsChangePassword() {
  return (
    <section className='bg-background border-foreground-lite/10 rounded-md border-1 p-4'>
      <h2 className='text-primary flex items-center gap-2'>
        <KeySquare size={20} className='text-primary' /> Change Password
      </h2>
      <hr className='text-foreground-lite/10 mt-4' />
      <div className='mt-4 space-y-2'>
        <Input
          label='current Password'
          type='password'
          placeholder='*******'
          autoComplete='off'
        />
        <Input
          label='new password'
          type='password'
          autoComplete='off'
          placeholder='*******'
        />
        <Button title='Update Password' variant='secondary' />
      </div>
    </section>
  )
}
