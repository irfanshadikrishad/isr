import { Schema, model, models } from 'mongoose'

const linkSchema = new Schema({
  type: {
    type: String,
    required: true,
    enum: ['website', 'github', 'play-store'],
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

const Project = models?.Project || model('Project', projectSchema)

export default Project
