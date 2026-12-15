// actions/projects.tsx
'use server'

import ProjectCard from '@/components/home/ProjectCard'
import { get_projects_page, parse_offset } from '@/lib/projects'
import type { ReactNode } from 'react'

export async function load_projects(cursor: string | null = null) {
  const offset = parse_offset(cursor)
  const { projects, next_cursor } = await get_projects_page(offset)

  const left: ReactNode[] = []
  const right: ReactNode[] = []

  projects.forEach((project, index) => {
    const card = <ProjectCard key={String(project._id)} project={project} />
    const column = index % 2 === 0 ? left : right // even index → LEFT, odd → RIGHT
    column.push(card)
  })

  return { left, right, next_cursor }
}
