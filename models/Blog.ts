import { model, models, Schema } from 'mongoose'
import slugify from 'slugify'

const blogSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      index: true,
      maxlength: [60, 'slug length is 60chars maximum'],
    },
    title: {
      type: String,
      required: true,
      maxlength: [60, 'title max length is 60chars'],
    },
    excerpt: {
      type: String,
      required: true,
      maxlength: [155, 'excerpt max length is 155chars'],
    },
    body: {
      type: String,
      required: [true, 'body is required'],
    },
    keywords: {
      type: [String],
      default: [],
      validate: {
        validator: (tags: string[]) => tags.length <= 10,
        message: 'Cannot have more than 10 tags',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

blogSchema.pre('save', function () {
  // Generate slug only on creation (or if one is somehow missing).
  // Never regenerate on title updates — the slug must stay stable
  // so existing URLs keep working.
  // — @irfanshadikrishad
  if (this.isNew || !this.slug) {
    this.slug = slugify(this.title, {
      lower: true,
      strict: true,
      trim: true,
    })
  }
})

export const Blog = models.Blog || model('Blog', blogSchema)
