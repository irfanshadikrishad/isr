import LinkButton from '@/components/shared/LinkButton'
import { ArrowUpRight } from 'lucide-react'

export default function Hero() {
  return (
    <section className='mx-auto w-full max-w-3xl px-4 md:px-0'>
      <div className='flex flex-col items-start pt-30 pb-15 text-left'>
        <p className='mb-5 text-sm'>Full-Stack Engineer • Web & Apps</p>
        <h1 className='text-left text-5xl font-bold capitalize'>
          Idea to <span className='gradient-txt'>production</span>,
          <br />
          handled end-to-end.
        </h1>
        <p className='mt-5 max-w-xl'>
          Web apps, e-commerce, and mobile, built with clean architecture,
          automated delivery, and monitoring from day one.
        </p>
        <div className='mt-10 flex items-center gap-4'>
          <LinkButton
            icon={ArrowUpRight}
            iconPosition='right'
            link='/contact'
            title='lets-talk'
            internal
            v2
          />
          <LinkButton
            icon={ArrowUpRight}
            iconPosition='right'
            link='/contact'
            title='view-my-work'
            internal
            v2
          />
        </div>
      </div>
    </section>
  )
}
