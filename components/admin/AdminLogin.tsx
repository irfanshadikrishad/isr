import AdminLoginForm from '@/components/admin/AdminLoginForm'
import Logo from '@/components/shared/Logo'

export default function AdminLogin() {
  return (
    <section className='container mx-auto flex min-h-[100vh] max-w-xs flex-col items-center justify-center space-y-2'>
      <Logo className='bg-primary size-[40px]' />
      <AdminLoginForm />
    </section>
  )
}
