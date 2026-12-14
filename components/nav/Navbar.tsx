'use client'

import { Menu, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useState } from 'react'

const NAV_LINKS = [
  { href: '/projects', label: 'projects' },
  { href: '/services', label: 'services' },
  // { href: '/blog', label: 'blogs' },
  { href: '/about', label: 'about' },
  { href: '/contact', label: 'contact' },
] as const

// Must match Tailwind's `sm` breakpoint (40rem = 640px)
const DESKTOP_QUERY = '(min-width: 40rem)'

const isActivePath = (pathname: string | null, href: string): boolean =>
  !!pathname && (pathname === href || pathname.startsWith(`${href}/`))

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [prevPathname, setPrevPathname] = useState(pathname)
  const menuId = useId()

  const closeMenu = useCallback(() => setOpen(false), [])

  // Close the menu on route change
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, closeMenu])

  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY)
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) closeMenu()
    }

    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [closeMenu])

  return (
    <nav aria-label='Primary' className='bg-secondary sticky top-0 z-50 w-full'>
      <div className='mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-4 md:px-0'>
        <Link href='/' aria-label='Home' onClick={closeMenu}>
          <Image
            src='/isr.svg'
            width={25}
            alt='isr logo'
            height={10}
            loading='eager'
            draggable='false'
          />
        </Link>

        <ul className='hidden items-center gap-6 sm:flex'>
          {NAV_LINKS.map(({ href, label }) => {
            const active = isActivePath(pathname, href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`hover:text-primary inline-block border-b-2 py-1 ${
                    active
                      ? 'border-b-primary text-primary -rotate-4'
                      : 'border-b-transparent'
                  }`}
                >
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>

        <button
          type='button'
          className='-mr-2 inline-flex h-10 w-10 items-center justify-center sm:hidden'
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? (
            <X size={24} aria-hidden='true' focusable='false' />
          ) : (
            <Menu size={24} aria-hidden='true' focusable='false' />
          )}
        </button>
      </div>

      {open && (
        <div className='bg-secondary absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-b border-current/10 shadow-lg sm:hidden'>
          <ul
            id={menuId}
            className='mx-auto flex w-full max-w-3xl flex-col px-4 pb-3'
          >
            {NAV_LINKS.map(({ href, label }) => {
              const active = isActivePath(pathname, href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={closeMenu}
                    aria-current={active ? 'page' : undefined}
                    className={`hover:text-primary block py-3 ${active ? 'text-primary underline underline-offset-7' : ''}`}
                  >
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </nav>
  )
}
