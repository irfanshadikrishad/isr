'use client'

import { logoutAction } from '@/actions/auth'
import Button from '@/components/shared/Button'
import { NAV_ITEMS, is_active } from '@/utils/nav'
import { HouseArrowRight, SquareArrowRightExit } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'

export function Topbar() {
  const pathname = usePathname()
  const current = NAV_ITEMS.find((item) => is_active(pathname, item.href))
  const router = useRouter()

  return (
    <header className='bg-background border-foreground-lite/10 sticky top-0 z-10 flex h-14 items-center justify-between border-b px-4 backdrop-blur md:px-6'>
      <p className='text-foreground text-sm font-medium'>
        {current?.label ?? 'Admin'}
      </p>
      <section>
        <Button
          title='home'
          icon={HouseArrowRight}
          iconPosition='right'
          variant='secondary'
          onClick={() => {
            router.push('/')
          }}
        />
        <Button
          title='logout'
          icon={SquareArrowRightExit}
          iconPosition='right'
          variant='secondary'
          onClick={() => {
            logoutAction()
          }}
        />
      </section>
    </header>
  )
}
