import { load_projects } from '@/actions/projects'
import LinkButton from '@/components/shared/LinkButton'
import Loader from '@/components/shared/Loader'
import SectionTitle from '@/components/shared/SectionHeader'
import { ArrowUpRight } from 'lucide-react'
import { connection } from 'next/server'
import { Suspense } from 'react'

export default async function RecentProjects() {
  await connection()
  const { left, right } = await load_projects()

  return (
    <Suspense fallback={<Loader />}>
      <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
        <SectionTitle
          id='projects'
          title='Check out my recent works'
          subtitle='Building sustainable solutions'
        />
        <div className='mt-5 grid max-w-3xl grid-cols-1 gap-12 md:grid-cols-2'>
          <div className='space-y-6 md:space-y-12'>{left}</div>
          <div className='space-y-6 md:mt-25 md:space-y-12'>{right}</div>
        </div>
        <section className='mt-4 flex items-center justify-center'>
          <LinkButton
            title='view-more'
            link='/projects'
            icon={ArrowUpRight}
            iconPosition='right'
            internal
            v2
          />
        </section>
      </section>
    </Suspense>
  )
}
