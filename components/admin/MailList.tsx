'use client'

import Button from '@/components/shared/Button'
import { toaster_failed } from '@/lib/toaster'
import { useCallback, useEffect, useRef, useState } from 'react'

const PAGE_SIZE = 20

// Resend's list item. Only `id` is relied on; the rest is rendered defensively.
type Mail = {
  id: string
  from?: string
  to?: string[] | string
  subject?: string | null
  created_at?: string
  last_event?: string | null
}

type Page = {
  mails: Mail[]
  has_more: boolean
  next_cursor: string | null
}

type Props = {
  /** POST route that returns { mails, has_more, next_cursor } */
  endpoint: string
  /** Which party to show under the subject: the sender or the recipients */
  counterpart: 'from' | 'to'
  empty_text: string
}

async function fetch_page(
  endpoint: string,
  after: string | null,
  signal: AbortSignal
): Promise<Page | null> {
  const req = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(
      after ? { limit: PAGE_SIZE, after } : { limit: PAGE_SIZE }
    ),
    cache: 'no-store',
    signal,
  })
  const res = await req.json().catch(() => null)

  if (!req.ok || !Array.isArray(res?.mails)) return null
  return {
    mails: res.mails as Mail[],
    has_more: Boolean(res.has_more),
    next_cursor: typeof res.next_cursor === 'string' ? res.next_cursor : null,
  }
}

function format_date(value?: string): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toLocaleString()
}

function format_party(mail: Mail, counterpart: 'from' | 'to'): string {
  if (counterpart === 'from') return mail.from ?? 'Unknown sender'
  const to = Array.isArray(mail.to) ? mail.to.join(', ') : mail.to
  return to || 'Unknown recipient'
}

export default function MailList({ endpoint, counterpart, empty_text }: Props) {
  const [mails, setMails] = useState<Mail[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [has_more, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true) // first page
  const [loading_more, setLoadingMore] = useState(false)
  const [failed, setFailed] = useState(false) // first page failed
  const [attempt, setAttempt] = useState(0) // bumped to re-run the first-page load

  // Synchronous lock against rapid double-clicks on "Load more"
  const more_lock = useRef(false)
  const controller_ref = useRef<AbortController | null>(null)

  // Reset list state during render when the endpoint changes, instead of
  // calling setState inside an effect (avoids a cascading extra render).
  const [prev_endpoint, setPrevEndpoint] = useState(endpoint)
  if (prev_endpoint !== endpoint) {
    setPrevEndpoint(endpoint)
    setMails([])
    setCursor(null)
    setHasMore(false)
    setLoadingMore(false)
    setFailed(false)
    setLoading(true)
  }

  // First page: runs on mount, on endpoint change, and on retry.
  // State is only updated after the awaited request, never synchronously.
  useEffect(() => {
    const controller = new AbortController()
    controller_ref.current = controller

    async function run() {
      try {
        const page = await fetch_page(endpoint, null, controller.signal)
        if (controller.signal.aborted) return
        if (!page) {
          setFailed(true)
          return
        }
        setMails(page.mails)
        setCursor(page.next_cursor)
        setHasMore(page.has_more)
      } catch {
        if (controller.signal.aborted) return
        setFailed(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    run()

    return () => {
      controller.abort()
      controller_ref.current?.abort() // also cancels an in-flight "Load more"
    }
  }, [endpoint, attempt])

  // Event handler, so synchronous state updates are fine here.
  const retry = useCallback(() => {
    setFailed(false)
    setLoading(true)
    setAttempt((n) => n + 1)
  }, [])

  async function load_more() {
    if (more_lock.current || !has_more || !cursor) return
    more_lock.current = true
    setLoadingMore(true)

    const controller = new AbortController()
    controller_ref.current = controller

    try {
      const page = await fetch_page(endpoint, cursor, controller.signal)
      if (controller.signal.aborted) return
      if (!page) {
        toaster_failed('Could not load more emails. Try again.')
        return
      }
      // De-duplicate by id as a safety net
      setMails((prev) => {
        const seen = new Set(prev.map((m) => m.id))
        return [...prev, ...page.mails.filter((m) => !seen.has(m.id))]
      })
      setCursor(page.next_cursor)
      setHasMore(page.has_more)
    } catch {
      if (controller.signal.aborted) return
      toaster_failed('Network error. Try again.')
    } finally {
      more_lock.current = false
      if (!controller.signal.aborted) setLoadingMore(false)
    }
  }

  if (loading) {
    return <p className='text-foreground-lite text-sm'>Loading emails...</p>
  }

  if (failed) {
    return (
      <section className='space-y-2'>
        <p role='alert' className='text-xs text-red-500'>
          Could not load emails.
        </p>
        <Button title='Retry' variant='secondary' onClick={retry} />
      </section>
    )
  }

  if (mails.length === 0) {
    return <p className='text-foreground-lite text-sm'>{empty_text}</p>
  }

  return (
    <section className='space-y-2'>
      <ul className='space-y-2'>
        {mails.map((mail) => {
          const date = format_date(mail.created_at)
          const status =
            counterpart === 'to' && typeof mail.last_event === 'string'
              ? mail.last_event
              : null
          return (
            <li
              key={mail.id}
              className='bg-secondary border-foreground-lite/10 rounded-md border-1 px-3 py-2'
            >
              <p className='text-primary truncate text-sm'>
                {mail.subject?.trim() || '(no subject)'}
              </p>
              <p className='text-foreground-lite truncate text-xs'>
                {format_party(mail, counterpart)}
                {date ? ` · ${date}` : ''}
                {status ? ` · ${status}` : ''}
              </p>
            </li>
          )
        })}
      </ul>

      {has_more ? (
        <Button
          title='Load more'
          variant='secondary'
          fullWidth
          loading={loading_more}
          onClick={load_more}
        />
      ) : null}
    </section>
  )
}
