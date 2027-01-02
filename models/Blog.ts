import {
  type InferSchemaType,
  type Model,
  model,
  models,
  Schema,
} from 'mongoose'
import slugify from 'slugify'

const SLUG_MAX_LENGTH = 60

const blogSchema = new Schema(
  {
    slug: {
      type: String,
      required: [
        true,
        'slug could not be generated, use letters or numbers in the title',
      ],
      lowercase: true,
      unique: true,
      index: true,
      maxlength: [
        SLUG_MAX_LENGTH,
        `slug length is ${SLUG_MAX_LENGTH}chars maximum`,
      ],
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

// Runs before validation so that `required` and `maxlength` see the slug.
blogSchema.pre('validate', function () {
  // Generate slug only on creation (or if one is somehow missing).
  // Never regenerate on title updates — the slug must stay stable
  // so existing URLs keep working.
  // — @irfanshadikrishad
  if ((this.isNew || !this.slug) && this.title) {
    // slugify can expand characters ("&" -> "and"), so cap the length
    this.slug = slugify(this.title, { lower: true, strict: true, trim: true })
      .slice(0, SLUG_MAX_LENGTH)
      .replace(/-+$/, '')
  }
})

export type BlogDocument = InferSchemaType<typeof blogSchema>

export const Blog =
  (models.Blog as Model<BlogDocument>) ||
  model<BlogDocument>('Blog', blogSchema)
