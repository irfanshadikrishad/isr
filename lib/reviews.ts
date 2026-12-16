import { connect_database } from '@/lib/database'
import Review, { ReviewTypes } from '@/models/Review'
import { CACHE_TAGS } from '@/utils/cache-tags'
import { cacheLife, cacheTag } from 'next/cache'

const MAX_REVIEWS = 15

const to_iso = (value: unknown): string => {
  const date = new Date(value as string | number | Date)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

// Throws on failure (used by the API route so errors are never cached or hidden)
export async function fetch_reviews(): Promise<ReviewTypes[]> {
  'use cache'
  cacheLife('hours')
  cacheTag(CACHE_TAGS.reviews)

  // Errors must propagate so a failure is never cached as an empty list
  await connect_database()
  const docs = await Review.find()
    .select(
      'projectTitle projectLogoUrl projectUrl reviewerName reviewerCompany reviewerAvatarUrl testimonial createdAt updatedAt'
    )
    .sort({ createdAt: -1, _id: -1 })
    .limit(MAX_REVIEWS)
    .lean()

  return docs.map((doc) => ({
    _id: String(doc._id),
    projectTitle: doc.projectTitle ?? '',
    projectLogoUrl: doc.projectLogoUrl ?? '',
    projectUrl: doc.projectUrl ?? '',
    reviewerName: doc.reviewerName ?? '',
    reviewerCompany: doc.reviewerCompany ?? '',
    reviewerAvatarUrl: doc.reviewerAvatarUrl ?? '',
    testimonial: doc.testimonial ?? '',
    createdAt: to_iso(doc.createdAt),
    updatedAt: to_iso(doc.updatedAt),
  }))
}
