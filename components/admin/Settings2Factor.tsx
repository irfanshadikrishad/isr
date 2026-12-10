import TwoFactorDisable from '@/components/admin/TwoFactorDisable'
import TwoFactorEnable from '@/components/admin/TwoFactorEnable'
import { requireUser } from '@/lib/dal'
import { BrickWallShield } from 'lucide-react'
import { use } from 'react'

export default function Settings2Factor() {
  const usr = requireUser()
  const user = use(usr)

  return (
    <div className='bg-background border-foreground-lite/10 rounded-md border-1 p-4'>
      <h2 className='text-primary flex items-center gap-2'>
        <BrickWallShield size={20} /> 2 Factor Authentication
        <span className='bg-secondary text-foreground-lite rounded-full px-3 py-1 text-xs'>
          {user.twoFactorEnabled ? 'Enabled' : 'Disabled'}
        </span>
      </h2>
      <hr className='text-foreground-lite/10 mt-4' />
      <section className='mt-3 space-y-2'>
        {user.twoFactorEnabled ? (
          <TwoFactorDisable />
        ) : (
          <TwoFactorEnable user={usr} />
        )}
      </section>
    </div>
  )
}
