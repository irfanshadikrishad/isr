'use client'

import ProjectCard from '@/components/home/ProjectCard'
import ProjectCardSkeleton from '@/components/home/ProjectCardSkeleton'
import type { ProjectsPage } from '@/lib/projects'
import { fetch_projects_page } from '@/lib/projects-api'
import type { ProjectTypes } from '@/types/projects'
import {
  type Dispatch,
  type ReactNode,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react'

// Mirrors PAGE_SIZE in lib/projects.ts (not imported: that module is server-only)
const SKELETON_COUNT = 4
const SKELETON_IDS = Array.from({ length: SKELETON_COUNT }, (_, i) => i)

const BUTTON_CLASS =
  'bg-secondary text-primary cursor-pointer rounded-md px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-60'

type Props = {
  /** false → show only the first page, no load-more button (home section) */
  paginate?: boolean
}

type State = {
  projects: ProjectTypes[]
  cursor: string | null
  initialized: boolean // first page arrived
  loading: boolean
  failed: boolean
}

type Action =
  | { type: 'start' }
  | { type: 'success'; page: ProjectsPage }
  | { type: 'failure' }

const initial_state: State = {
  projects: [],
  cursor: null,
  initialized: false,
  loading: true,
  failed: false,
}

function merge_unique(prev: ProjectTypes[], incoming: ProjectTypes[]) {
  // Offset pagination can repeat an item if data changes between requests
  const seen = new Set(prev.map((project) => String(project._id)))
  return [
    ...prev,
    ...incoming.filter((project) => !seen.has(String(project._id))),
  ]
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'start':
      return { ...state, loading: true, failed: false }
    case 'success':
      return {
        projects: merge_unique(state.projects, action.page.projects),
        cursor: action.page.next_cursor,
        initialized: true,
        loading: false,
        failed: false,
      }
    case 'failure':
      return { ...state, loading: false, failed: true }
  }
}

// Module-level on purpose: dispatch only happens inside promise callbacks,
// never synchronously, so it is safe to call from an effect.
function request_page(
  from: string | null,
  ctrl: AbortController,
  dispatch: Dispatch<Action>,
  on_settled: () => void
) {
  fetch_projects_page(from, ctrl.signal)
    .then((page) => {
      if (!ctrl.signal.aborted) dispatch({ type: 'success', page })
    })
    .catch(() => {
      if (!ctrl.signal.aborted) dispatch({ type: 'failure' })
    })
    .finally(() => {
      if (!ctrl.signal.aborted) on_settled() // aborted → unmounted/replaced
    })
}

function split_columns<T>(items: T[]) {
  const left: T[] = []
  const right: T[] = []
  items.forEach((item, index) => {
    // even index → LEFT, odd → RIGHT
    ;(index % 2 === 0 ? left : right).push(item)
  })
  return { left, right }
}

function Columns({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className='mt-5 grid max-w-3xl grid-cols-1 gap-12 md:grid-cols-2'>
      <div className='space-y-6 md:space-y-12'>{left}</div>
      <div className='space-y-6 md:mt-25 md:space-y-12'>{right}</div>
    </div>
  )
}

export default function ProjectsGrid({ paginate = true }: Props) {
  const [state, dispatch] = useReducer(reducer, initial_state)
  const { projects, cursor, initialized, loading, failed } = state
  const busy = useRef(false) // blocks double-clicks before state re-renders
  const controller = useRef<AbortController | null>(null)

  // First page. Initial state is already loading=true / failed=false.
  useEffect(() => {
    const ctrl = new AbortController()
    controller.current = ctrl
    busy.current = true
    request_page(null, ctrl, dispatch, () => {
      busy.current = false
    })

    return () => {
      controller.current?.abort()
      busy.current = false
    }
  }, [])

  const { left, right } = useMemo(() => split_columns(projects), [projects])

  // User-triggered loads (event handlers may dispatch synchronously)
  function start(from: string | null) {
    if (busy.current) return

    busy.current = true
    const ctrl = new AbortController()
    controller.current = ctrl
    dispatch({ type: 'start' })
    request_page(from, ctrl, dispatch, () => {
      busy.current = false
    })
  }

  function handle_retry() {
    start(initialized ? cursor : null)
  }

  function handle_load_more() {
    if (!initialized || cursor === null) return
    start(cursor)
  }

  if (!initialized) {
    if (failed) {
      return (
        <section className='mt-5 flex flex-col items-center gap-2'>
          <p role='alert' className='text-primary text-xs'>
            couldn&apos;t load projects
          </p>
          <button type='button' onClick={handle_retry} className={BUTTON_CLASS}>
            retry
          </button>
        </section>
      )
    }

    const skeletons = split_columns(SKELETON_IDS)
    return (
      <div role='status' aria-live='polite'>
        <span className='sr-only'>loading projects...</span>
        <Columns
          left={skeletons.left.map((id) => (
            <ProjectCardSkeleton key={id} />
          ))}
          right={skeletons.right.map((id) => (
            <ProjectCardSkeleton key={id} />
          ))}
        />
      </div>
    )
  }

  if (projects.length === 0) {
    return <p className='text-foreground-lite mt-5 text-sm'>no projects yet</p>
  }

  return (
    <>
      <Columns
        left={left.map((project) => (
          <ProjectCard key={String(project._id)} project={project} />
        ))}
        right={right.map((project) => (
          <ProjectCard key={String(project._id)} project={project} />
        ))}
      />
      {paginate && cursor !== null && (
        <section className='mt-4 flex flex-col items-center justify-center gap-2'>
          <button
            type='button'
            onClick={failed ? handle_retry : handle_load_more}
            disabled={loading}
            aria-busy={loading}
            className={BUTTON_CLASS}
          >
            {loading ? 'loading...' : failed ? 'retry' : 'load-more'}
          </button>
          {failed && (
            <p role='alert' className='text-primary text-xs'>
              couldn&apos;t load more projects
            </p>
          )}
        </section>
      )}
    </>
  )
}
