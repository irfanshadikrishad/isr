import { model, models, Schema } from 'mongoose'

const reviewSchema = new Schema(
  {
    projectTitle: { type: String, required: true },
    projectLogoUrl: { type: String, required: true },
    projectUrl: { type: String, required: true },

    reviewerName: { type: String, required: true },
    reviewerCompany: { type: String, required: true },
    reviewerAvatarUrl: { type: String, required: true },

    testimonial: { type: String, required: true },
  },
  { timestamps: true }
)

const Review = models.Review || model('Review', reviewSchema)

export type ReviewTypes = {
  _id: string
  projectTitle: string
  projectLogoUrl: string
  projectUrl: string
  reviewerName: string
  reviewerCompany: string
  reviewerAvatarUrl: string
  testimonial: string
  createdAt: string
  updatedAt: string
}

export default Review
