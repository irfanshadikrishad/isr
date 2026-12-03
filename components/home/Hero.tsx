import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

export default function Hero() {
  return (
    <section className='mx-auto w-full max-w-3xl px-4 md:px-0'>
      <div className='flex flex-col items-start pt-30 pb-15 text-left'>
        <p className='mb-5 text-sm'>Full-Stack Engineer • Web & Apps</p>
        <h1 className='text-left text-5xl font-bold'>
          Idea to <span className='gradient-txt'>production</span>,
          <br />
          handled end-to-end.
        </h1>
        <p className='mt-5 max-w-xl'>
          Web apps, e-commerce, and mobile, built with clean architecture,
          automated delivery, and monitoring from day one.
        </p>
        <div className='mt-10 flex items-center gap-4'>
          <Link
            href='/contact'
            className='gradient-btn text-background hover:bg-primary-dark inline-flex items-center justify-center gap-1.5 rounded-sm px-4 py-1.5 text-sm lowercase'
          >
            <span>let&apos;s talk</span>
            <ChevronRight size={16} strokeWidth={2.5} className='shrink-0' />
          </Link>
          <Link
            href='/projects'
            className='gradient-txt hover:text-primary-dark flex items-center gap-2'
          >
            view my work
          </Link>
        </div>
      </div>
    </section>
  )
}
