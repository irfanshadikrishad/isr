import ProfileForm from '@/app/(admin)/admin/(panel)/settings/_components/ProfileForm'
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
      <ProfileForm name={user.name ?? ''} email={user.email ?? ''} />
    </section>
  )
}
