import { PROJECT_LINK_TYPES } from '@/types/projects'
import { Schema, model, models } from 'mongoose'

const linkSchema = new Schema({
  type: {
    type: String,
    required: true,
    enum: PROJECT_LINK_TYPES,
  },
  url: { type: String, required: true },
})

const projectSchema = new Schema(
  {
    title: { type: String, required: true },
    subTitle: { type: String, required: true },
    imageSrc: { type: String, required: true },
    imageAlt: { type: String, required: true },
    achivements: [{ type: String }],
    links: [linkSchema],
    isActive: {
      type: Boolean,
      required: false,
      default: true,
    },
  },
  { timestamps: true }
)

projectSchema.index({ createdAt: -1, _id: -1 })

const Project = models?.Project || model('Project', projectSchema)

export default Project
