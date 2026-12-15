// lib/projects.ts
import { connect_database } from '@/lib/database'
import Project from '@/models/Project'
import type { ProjectTypes } from '@/types/projects'
import { CACHE_TAGS } from '@/utils/cache-tags'
import { cacheLife, cacheTag } from 'next/cache'

export const PAGE_SIZE = 4
// Each offset becomes its own cache entry, so bound how many can exist
const MAX_OFFSET = 1000
const CURSOR_PATTERN = /^\d{1,4}$/ // opaque to the client; here it's the number of items already loaded

export type ProjectsPage = {
  projects: ProjectTypes[]
  next_cursor: string | null
}

export function parse_offset(cursor: string | null | undefined): number {
  if (cursor === null || cursor === undefined) return 0
  if (typeof cursor !== 'string' || !CURSOR_PATTERN.test(cursor)) {
    throw new Error('Invalid cursor')
  }
  const offset = Number(cursor)
  // Legitimate cursors are always multiples of PAGE_SIZE
  if (offset > MAX_OFFSET || offset % PAGE_SIZE !== 0) {
    throw new Error('Invalid cursor')
  }
  return offset
}

export async function get_projects_page(offset: number): Promise<ProjectsPage> {
  'use cache'
  cacheLife('hours')
  cacheTag(CACHE_TAGS.projects)

  // No try/catch on purpose: a thrown error is not cached, a returned [] would be
  await connect_database()

  // _id is a tiebreaker so the order is deterministic even when createdAt
  // is identical or missing. Fetch one extra document to know if more exist.
  const docs = await Project.find({})
    .sort({ createdAt: -1, _id: -1 })
    .skip(offset)
    .limit(PAGE_SIZE + 1)
    .lean()

  const has_more = docs.length > PAGE_SIZE
  const page = has_more ? docs.slice(0, PAGE_SIZE) : docs

  return {
    // Cached values must be plain serializable data (no ObjectId / Date instances)
    projects: JSON.parse(JSON.stringify(page)) as ProjectTypes[],
    next_cursor: has_more ? String(offset + page.length) : null,
  }
}
