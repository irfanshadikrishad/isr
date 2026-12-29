import NavLink from '@/components/nav/NavLink'
import Logo from '@/components/shared/Logo'
import { add_utm_source } from '@/utils/links'
import { CircleLetterC } from 'lucide-react'
import Link from 'next/link'

type Column = {
  title: string
  links: readonly (readonly [href: string, label: string])[]
  nav?: boolean // highlight the active route
  utm?: boolean // append utm_source
}

const COLUMNS: readonly Column[] = [
  {
    title: 'Navigation',
    links: [
      ['/', 'Home'],
      ['/projects', 'Projects'],
      ['/services', 'Services'],
      // ['/blog', 'Blogs'],
      ['/about', 'About'],
      ['/contact', 'Contact'],
    ],
  },
  {
    title: 'Social',
    utm: true,
    links: [
      ['https://instagram.com/irfanshadikrishad', 'Instagram'],
      ['https://github.com/irfanshadikrishad', 'Github'],
      ['https://linkedin.com/in/irfanshadikrishad', 'LinkedIn'],
      ['https://youtube.com/@zeitu', 'YouTube'],
    ],
  },
  {
    title: 'Important',
    links: [
      ['/sitemap.xml', 'Sitemap'],
      ['https://github.com/irfanshadikrishad.gpg', 'GPG'],
      ['https://github.com/irfanshadikrishad.keys', 'SSH'],
      ['/hostinger', 'Hostinger'],
    ],
  },
]

export default function Footer() {
  return (
    <footer className='bg-secondary mt-auto py-20'>
      <section className='mx-auto max-w-3xl px-4 md:px-0'>
        <section className='grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-y-4'>
          <section>
            <Link href='/' className='col-span-3 inline-block md:col-span-1'>
              <Logo className='bg-primary size-[25px]' />
            </Link>
            <p className='text-foreground mt-2 text-sm'>
              Building reliable and
              <br /> scaleable softwares.
            </p>
          </section>
          {COLUMNS.map(({ title, links, utm }) => (
            <section key={title} className='flex flex-col gap-1.5 md:gap-0'>
              <h2 className='gradient-txt font-semibold'>{title}</h2>
              {links.map(([href, label]) => {
                if (href.startsWith('/') && !href.includes('.')) {
                  return (
                    <NavLink key={href} href={href}>
                      {label}
                    </NavLink>
                  )
                }
                const external = href.startsWith('http')
                return (
                  <Link
                    key={href}
                    href={utm ? add_utm_source(href) : href}
                    className='hover:text-primary text-sm'
                    {...(external && {
                      target: '_blank',
                      rel: 'noopener noreferrer',
                    })}
                  >
                    {label}
                  </Link>
                )
              })}
            </section>
          ))}
        </section>
        <p className='text-foreground-lite flex flex-wrap items-center justify-center gap-1 pt-10 text-center text-sm'>
          <span>Copyright</span>
          <CircleLetterC size={15} className='text-primary shrink-0' />
          <span>2026 | irfanshadikrishad</span>
        </p>
      </section>
    </footer>
  )
}
