import AdminLoginForm from '@/components/admin/AdminLoginForm'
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
      <AdminLoginForm />
    </section>
  )
}
