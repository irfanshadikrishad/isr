import ProjectsGrid from '@/components/home/ProjectsGrid'
import SectionTitle from '@/components/shared/SectionHeader'

export default function Projects() {
  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionTitle
        id='projects'
        title='Check out my recent works'
        subtitle='Building sustainable solutions'
      />
      <ProjectsGrid />
    </section>
  )
}
