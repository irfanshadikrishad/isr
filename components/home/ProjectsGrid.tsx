'use client'

import { load_projects } from '@/actions/projects'
import { type ReactNode, useRef, useState } from 'react'

type Props = {
  initial_left: ReactNode[]
  initial_right: ReactNode[]
  initial_cursor: string | null
}

export default function ProjectsGrid({
  initial_left,
  initial_right,
  initial_cursor,
}: Props) {
  const [left, set_left] = useState(initial_left)
  const [right, set_right] = useState(initial_right)
  const [cursor, set_cursor] = useState(initial_cursor)
  const [loading, set_loading] = useState(false)
  const [failed, set_failed] = useState(false)
  const busy = useRef(false) // blocks double-clicks before state re-renders

  async function handle_load_more() {
    if (cursor === null || busy.current) return

    busy.current = true
    set_loading(true)
    set_failed(false)

    try {
      const next = await load_projects(cursor)
      set_left((prev) => [...prev, ...next.left])
      set_right((prev) => [...prev, ...next.right])
      set_cursor(next.next_cursor)
    } catch {
      set_failed(true)
    } finally {
      busy.current = false
      set_loading(false)
    }
  }

  return (
    <>
      <div className='mt-5 grid max-w-3xl grid-cols-1 gap-12 md:grid-cols-2'>
        <div className='space-y-6 md:space-y-12'>{left}</div>
        <div className='space-y-6 md:mt-25 md:space-y-12'>{right}</div>
      </div>
      {cursor !== null && (
        <section className='mt-4 flex flex-col items-center justify-center gap-2'>
          <button
            type='button'
            onClick={handle_load_more}
            disabled={loading}
            aria-busy={loading}
            className='bg-secondary text-primary cursor-pointer rounded-md px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-60'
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
