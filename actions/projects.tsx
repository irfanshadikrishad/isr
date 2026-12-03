'use server'

import ProjectCard from '@/components/home/ProjectCard'
import { connect_database } from '@/lib/database'
import Project from '@/models/Project'
import type { ProjectTypes } from '@/types/projects'
import type { ReactNode } from 'react'

const PAGE_SIZE = 4 // keep even so the left/right alternation stays consistent across pages
const CURSOR_PATTERN = /^\d{1,5}$/ // opaque to the client; here it's the number of items already loaded

function parse_offset(cursor: string | null): number {
  if (cursor === null || cursor === undefined) return 0
  if (typeof cursor !== 'string' || !CURSOR_PATTERN.test(cursor)) {
    throw new Error('Invalid cursor')
  }
  return Number(cursor)
}

export async function load_projects(cursor: string | null = null) {
  const offset = parse_offset(cursor)

  await connect_database()

  // _id is a tiebreaker so the order is deterministic even when createdAt
  // is identical or missing. Fetch one extra document to know if more exist.
  const docs = await Project.find({})
    .sort({ createdAt: -1, _id: -1 })
    .skip(offset)
    .limit(PAGE_SIZE + 1)
    .lean<ProjectTypes[]>()

  const has_more = docs.length > PAGE_SIZE
  const page = has_more ? docs.slice(0, PAGE_SIZE) : docs

  const left: ReactNode[] = []
  const right: ReactNode[] = []

  page.forEach((project, index) => {
    const card = <ProjectCard key={String(project._id)} project={project} />
    const column = index % 2 === 0 ? left : right // even index → LEFT, odd → RIGHT
    column.push(card)
  })

  const next_cursor = has_more ? String(offset + page.length) : null

  return { left, right, next_cursor }
}
