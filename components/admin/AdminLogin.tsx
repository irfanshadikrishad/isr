import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import Image from 'next/image'

export default function AdminLogin() {
  return (
    <section className='container mx-auto flex min-h-[100vh] max-w-xs flex-col items-center justify-center space-y-2'>
      <Image
        src='/isr.svg'
        alt='isr'
        width={40}
        height={15}
        draggable='false'
      />
      <Input
        type='email'
        label='email'
        placeholder='user@irfanshadikrishad.dev'
        containerClassName='w-full'
        required
      />
      <Input
        type='password'
        label='password'
        placeholder='********'
        containerClassName='w-full'
        required
      />
      <Button title='login' variant='secondary' fullWidth className='mt-1' />
    </section>
  )
}
