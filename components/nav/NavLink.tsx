'use client'

import PenStroke from '@/components/shared/PenStroke'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

export default function NavLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  const active = usePathname() === href

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`hover:text-primary text-sm ${active ? 'text-primary' : ''}`}
    >
      {/* Inner span keeps the stroke as wide as the word */}
      <span className='relative inline-block'>
        {children}
        {active && (
          <PenStroke className='absolute inset-x-0 -bottom-1 h-2 w-full' />
        )}
      </span>
    </Link>
  )
}
