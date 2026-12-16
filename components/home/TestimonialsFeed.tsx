'use client'

import TestimonialCardSkeleton from '@/components/home/TestimonialCardSkeleton'
import TestimonialSwipes from '@/components/home/TestimonialSwipes'
import { load_reviews } from '@/lib/reviews-api'
import type { ReviewTypes } from '@/models/Review'
import { type Dispatch, useEffect, useReducer, useRef } from 'react'

const BUTTON_CLASS =
  'bg-secondary text-primary cursor-pointer rounded-md px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-60'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; reviews: ReviewTypes[] }

type Action =
  | { type: 'start' }
  | { type: 'success'; reviews: ReviewTypes[] }
  | { type: 'failure' }

function reducer(_state: State, action: Action): State {
  switch (action.type) {
    case 'start':
      return { status: 'loading' }
    case 'success':
      return { status: 'success', reviews: action.reviews }
    case 'failure':
      return { status: 'error' }
  }
}

// Module-level on purpose: dispatch only happens inside promise callbacks,
// never synchronously, so it is safe to call from an effect.
function request_reviews(ctrl: AbortController, dispatch: Dispatch<Action>) {
  load_reviews(ctrl.signal)
    .then((reviews) => {
      if (!ctrl.signal.aborted) dispatch({ type: 'success', reviews })
    })
    .catch(() => {
      if (!ctrl.signal.aborted) dispatch({ type: 'failure' }) // aborted → unmounted/replaced
    })
}

export default function TestimonialsFeed() {
  const [state, dispatch] = useReducer(reducer, { status: 'loading' })
  const controller = useRef<AbortController | null>(null)

  // Initial state is already 'loading', so no setState is needed here
  useEffect(() => {
    const ctrl = new AbortController()
    controller.current = ctrl
    request_reviews(ctrl, dispatch)

    return () => controller.current?.abort()
  }, [])

  function handle_retry() {
    controller.current?.abort() // drop any in-flight request (double-click safe)
    const ctrl = new AbortController()
    controller.current = ctrl
    dispatch({ type: 'start' })
    request_reviews(ctrl, dispatch)
  }

  if (state.status === 'loading') {
    return (
      <div
        role='status'
        aria-live='polite'
        className='mt-4 grid grid-cols-1 gap-5 md:grid-cols-2'
      >
        <span className='sr-only'>loading testimonials...</span>
        <TestimonialCardSkeleton />
        <div className='hidden md:block'>
          <TestimonialCardSkeleton />
        </div>
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <section className='mt-4 flex flex-col items-center gap-2'>
        <p role='alert' className='text-primary text-xs'>
          couldn&apos;t load testimonials
        </p>
        <button type='button' onClick={handle_retry} className={BUTTON_CLASS}>
          retry
        </button>
      </section>
    )
  }

  if (state.reviews.length === 0) {
    return (
      <p className='text-foreground-lite mt-4 text-sm'>no testimonials yet</p>
    )
  }

  return <TestimonialSwipes reviews={state.reviews} />
}
