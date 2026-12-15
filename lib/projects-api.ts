import type { ProjectsPage } from '@/lib/projects'

const ENDPOINT = '/api/projects'
const TIMEOUT_MS = 15_000

function is_projects_page(value: unknown): value is ProjectsPage {
  if (typeof value !== 'object' || value === null) return false
  const { projects, next_cursor } = value as Record<string, unknown>
  return (
    Array.isArray(projects) &&
    (next_cursor === null || typeof next_cursor === 'string')
  )
}

export async function fetch_projects_page(
  cursor: string | null,
  signal?: AbortSignal
): Promise<ProjectsPage> {
  const url =
    cursor === null
      ? ENDPOINT
      : `${ENDPOINT}?cursor=${encodeURIComponent(cursor)}`

  // A hung request must not leave the UI stuck in "loading" forever
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout

  const res = await fetch(url, {
    signal: combined,
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)

  const data: unknown = await res.json()
  if (!is_projects_page(data)) throw new Error('Malformed response')
  return data
}
