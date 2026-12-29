import { connect_database } from '@/lib/database'
import Project from '@/models/Project'
import type { AdminProject, ProjectInput } from '@/types/projects'
import type { Types } from 'mongoose'

export const ADMIN_PAGE_SIZE = 10

// Shape returned by lean(). Older documents may lack the optional fields.
type LeanProject = Pick<
  ProjectInput,
  'title' | 'subTitle' | 'imageSrc' | 'imageAlt'
> &
  Partial<Pick<ProjectInput, 'achivements' | 'links' | 'isActive'>> & {
    _id: Types.ObjectId
  }

// Plain objects only: ObjectIds and Dates can't be passed to client components
function to_admin_project(doc: LeanProject): AdminProject {
  return {
    id: String(doc._id),
    title: doc.title,
    subTitle: doc.subTitle,
    imageSrc: doc.imageSrc,
    imageAlt: doc.imageAlt,
    achivements: [...(doc.achivements ?? [])],
    links: (doc.links ?? []).map(({ type, url }) => ({ type, url })),
    isActive: doc.isActive !== false,
  }
}

// Not cached: admins must see current data, including inactive projects.
export async function get_admin_projects(requested_page: number) {
  await connect_database()

  const total = await Project.countDocuments()
  const total_pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE))
  const page = Math.min(Math.max(1, requested_page), total_pages)

  const docs = await Project.find()
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * ADMIN_PAGE_SIZE)
    .limit(ADMIN_PAGE_SIZE)
    .lean<LeanProject[]>()

  const projects = docs.map(to_admin_project)

  return { projects, page, total, total_pages }
}

export async function update_project_by_id(id: string, input: ProjectInput) {
  await connect_database()
  const result = await Project.updateOne(
    { _id: id },
    { $set: input },
    { runValidators: true }
  )
  return result.matchedCount === 1
}

export async function delete_project_by_id(id: string) {
  await connect_database()
  const result = await Project.deleteOne({ _id: id })
  return result.deletedCount === 1
}
