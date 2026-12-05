'use server'

import { connect_database } from '@/lib/database'
import Review, { ReviewTypes } from '@/models/Review'
import { Logger } from '@irfanshadikrishad/logger'
import { connection } from 'next/server'

const log = Logger.child('reviews')

const to_iso = (value: unknown): string => {
  const date = new Date(value as string | number | Date)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

export async function get_reviews(): Promise<ReviewTypes[]> {
  // Must stay OUTSIDE the try/catch: during prerender this rejects on purpose,
  // and React needs to see that rejection instead of our catch block.
  // added dec 5, 2026 because build gave prerender error — @irfanshadikrishad
  await connection()
  try {
    await connect_database()
    const docs = await Review.find().sort({ createdAt: -1 }).lean()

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
  } catch (error) {
    log.ERROR(`${(error as Error).message}`)
    return []
  }
}
