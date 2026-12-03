'use client'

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
      className={`hover:text-primary text-sm ${active ? 'text-primary underline' : ''}`}
    >
      {children}
    </Link>
  )
}
