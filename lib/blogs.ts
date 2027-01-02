import { BLOGS_TAG } from '@/lib/blog-api'
import { connect_database } from '@/lib/database'
import { Blog } from '@/models/Blog'
import { cacheLife, cacheTag } from 'next/cache'

export const BLOGS_PAGE_SIZE = 10
export const BLOGS_MAX_PAGE_SIZE = 50

const LIST_FIELDS = 'slug title excerpt keywords createdAt updatedAt'

type BlogRecord = {
  _id: { toString(): string }
  slug: string
  title: string
  excerpt: string
  body?: string
  keywords: string[]
  createdAt: Date
  updatedAt: Date
}

// cached values must be serializable, so convert Dates and drop ObjectIds
function to_summary(blog: BlogRecord) {
  return {
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt,
    keywords: [...blog.keywords],
    createdAt: blog.createdAt.toISOString(),
    updatedAt: blog.updatedAt.toISOString(),
  }
}

export async function fetch_blogs(cursor: string | null, limit: number) {
  'use cache'
  cacheTag(BLOGS_TAG)
  cacheLife('hours')

  await connect_database()

  // keyset pagination: stays fast on deep pages, no duplicates on new posts
  const blogs = await Blog.find({
    isActive: true,
    ...(cursor && { _id: { $lt: cursor } }),
  })
    .select(LIST_FIELDS)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .lean<BlogRecord[]>()

  const has_more = blogs.length > limit
  const page = blogs.slice(0, limit)

  return {
    blogs: page.map(to_summary),
    next_cursor: has_more ? page[page.length - 1]._id.toString() : null,
  }
}

export async function fetch_blog_by_slug(slug: string) {
  'use cache'
  cacheTag(BLOGS_TAG, `blog:${slug}`)
  cacheLife('hours')

  await connect_database()

  const blog = await Blog.findOne({ slug, isActive: true })
    .select(`${LIST_FIELDS} body`)
    .lean<BlogRecord>()

  return blog ? { ...to_summary(blog), body: blog.body ?? '' } : null
}
