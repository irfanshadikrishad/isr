import type { ReviewTypes } from '@/models/Review'

const ENDPOINT = '/api/reviews'
const TIMEOUT_MS = 15_000

function is_review(value: unknown): value is ReviewTypes {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Record<string, unknown>)._id === 'string'
  )
}

function is_reviews_response(
  value: unknown
): value is { reviews: ReviewTypes[] } {
  if (typeof value !== 'object' || value === null) return false
  const { reviews } = value as Record<string, unknown>
  return Array.isArray(reviews) && reviews.every(is_review)
}

export async function load_reviews(
  signal?: AbortSignal
): Promise<ReviewTypes[]> {
  // A hung request must not leave the UI stuck in "loading" forever
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout

  const res = await fetch(ENDPOINT, {
    signal: combined,
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)

  const data: unknown = await res.json()
  if (!is_reviews_response(data)) throw new Error('Malformed response')
  return data.reviews
}
