'use client'

import { NAV_ITEMS, is_active } from '@/utils/nav'
import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

export function MobileNav() {
  const pathname = usePathname()
  const nav_ref = useRef<HTMLElement>(null)

  const [opened_on, set_opened_on] = useState<string | null>(null)
  const open = opened_on === pathname

  useEffect(() => {
    if (!open) return

    const on_key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') set_opened_on(null)
    }

    const on_pointer = (e: PointerEvent) => {
      if (nav_ref.current && !nav_ref.current.contains(e.target as Node)) {
        set_opened_on(null)
      }
    }

    window.addEventListener('keydown', on_key)
    document.addEventListener('pointerdown', on_pointer)

    return () => {
      window.removeEventListener('keydown', on_key)
      document.removeEventListener('pointerdown', on_pointer)
    }
  }, [open])

  return (
    <nav
      ref={nav_ref}
      aria-label='Admin sections'
      className='bg-background border-foreground-lite/10 relative border-b md:hidden'
    >
      <button
        type='button'
        aria-expanded={open}
        aria-controls='mobile-nav-menu'
        onClick={() => set_opened_on(open ? null : pathname)}
        className='text-primary flex w-full items-center justify-between px-4 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700'
      >
        Menu
        {open ? (
          <X className='h-4 w-4' aria-hidden />
        ) : (
          <Menu className='h-4 w-4' aria-hidden />
        )}
      </button>

      {open && (
        <ul
          id='mobile-nav-menu'
          className='bg-background border-foreground-lite/10 absolute inset-x-0 top-full z-20 max-h-[70vh] space-y-1 overflow-y-auto border-b p-2 shadow-lg'
        >
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = is_active(pathname, href)

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    active
                      ? 'bg-secondary text-primary font-medium'
                      : 'text-primary hover:bg-secondary'
                  }`}
                >
                  <Icon className='h-4 w-4 shrink-0' aria-hidden />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </nav>
  )
}
