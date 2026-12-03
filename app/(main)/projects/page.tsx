export const instant = false

import { load_projects } from '@/actions/projects'
import ProjectsGrid from '@/components/home/ProjectsGrid'
import SectionTitle from '@/components/shared/SectionHeader'
import { connection } from 'next/server'

export default async function Projects() {
  await connection()
  const { left, right, next_cursor } = await load_projects()

  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionTitle
        id='projects'
        title='Check out my recent works'
        subtitle='Building sustainable solutions'
      />
      <ProjectsGrid
        initial_left={left}
        initial_right={right}
        initial_cursor={next_cursor}
      />
    </section>
  )
}
