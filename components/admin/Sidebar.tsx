'use client'

import { NAV_ITEMS, is_active } from '@/utils/nav'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Sidebar({ version }: { version: string }) {
  const pathname = usePathname()

  return (
    <aside className='bg-background border-foreground-lite/10 sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r md:flex'>
      <div className='text-primary border-foreground-lite/10 flex h-14 items-center border-b px-5 text-sm font-semibold'>
        <Image
          src='/isr.svg'
          alt='isr'
          width={25}
          height={15}
          draggable='false'
          loading='eager'
        />
      </div>

      <nav
        aria-label='Admin sections'
        className='flex-1 space-y-1 overflow-y-auto p-3'
      >
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = is_active(pathname, href)

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 motion-reduce:transition-none ${
                active
                  ? 'bg-secondary text-primary font-medium'
                  : 'hover:bg-secondary hover:text-primary text-foreground border-transparent'
              }`}
            >
              <Icon className='h-4 w-4 shrink-0' aria-hidden />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className='border-foreground-lite/10 text-primary border-t px-5 py-3 text-xs'>
        v{version}
      </div>
    </aside>
  )
}
