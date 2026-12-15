import ProjectsGrid from '@/components/home/ProjectsGrid'
import LinkButton from '@/components/shared/LinkButton'
import SectionTitle from '@/components/shared/SectionHeader'
import { ArrowUpRight } from 'lucide-react'

export default function RecentProjects() {
  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionTitle
        id='projects'
        title='Check out my recent works'
        subtitle='Building sustainable solutions'
      />
      <ProjectsGrid paginate={false} />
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
  )
}
