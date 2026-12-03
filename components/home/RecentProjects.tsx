import ProjectCard from '@/components/home/ProjectCard'
import LinkButton from '@/components/shared/LinkButton'
import SectionTitle from '@/components/shared/SectionHeader'
import { connect_database } from '@/lib/database'
import Project from '@/models/Project'
import { ProjectTypes } from '@/types/projects'
import { ArrowUpRight } from 'lucide-react'
import { connection } from 'next/server'

export default async function RecentProjects() {
  await connection()
  await connect_database()
  const projects = await Project.find({})
    .sort({ createdAt: -1 })
    .limit(4)
    .lean()

  const left_column_projects: ProjectTypes[] = []
  const right_column_projects: ProjectTypes[] = []

  projects.forEach((project, index) => {
    if (index % 2 === 0) {
      left_column_projects.push(project) // even index → LEFT
    } else {
      right_column_projects.push(project) // odd index → RIGHT
    }
  })

  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionTitle
        id='projects'
        title='Check out my recent works'
        subtitle='Building sustainable solutions'
      />
      <div className='mt-5 grid max-w-3xl grid-cols-1 gap-12 md:grid-cols-2'>
        <div className='space-y-6 md:space-y-12'>
          {left_column_projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
        <div className='space-y-6 md:mt-25 md:space-y-12'>
          {right_column_projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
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
  )
}
