import ProjectRow from '@/components/admin/ProjectRow'
import SectionHeader from '@/components/shared/SectionHeader'
import { get_admin_projects } from '@/lib/admin-projects'
import { requireUser } from '@/lib/dal'
import Link from 'next/link'

const GRID = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'

export function AdminProjectsSkeleton() {
  return (
    <main aria-busy='true'>
      <SectionHeader title='Projects' />
      <div className={`mt-4 ${GRID}`}>
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className='h-80 animate-pulse rounded-md bg-current/10 motion-reduce:animate-none'
          />
        ))}
      </div>
    </main>
  )
}

export default async function AdminProjectsSection({
  search_params,
}: {
  search_params: Promise<{ page?: string | string[] }>
}) {
  // Auth first: nothing is queried for signed-out visitors
  const user = await requireUser()
  if (!user) return null

  const { page: raw_page } = await search_params
  const requested =
    typeof raw_page === 'string' && /^\d{1,6}$/.test(raw_page)
      ? Number(raw_page)
      : 1
  const { projects, page, total, total_pages } =
    await get_admin_projects(requested)

  return (
    <main>
      <SectionHeader title={`Projects (${total})`} />
      <section className='mt-4'>
        {projects.length === 0 ? (
          <p className='py-6'>No projects yet.</p>
        ) : (
          <div className={GRID}>
            {projects.map((project, index) => (
              <ProjectRow
                key={project.id}
                project={project}
                eager={index < 4}
              />
            ))}
          </div>
        )}

        {total_pages > 1 && (
          <nav aria-label='Pagination' className='mt-6 flex items-center gap-4'>
            {page > 1 && <Link href={`?page=${page - 1}`}>Previous</Link>}
            <span className='text-sm'>
              Page {page} of {total_pages}
            </span>
            {page < total_pages && <Link href={`?page=${page + 1}`}>Next</Link>}
          </nav>
        )}
      </section>
    </main>
  )
}
