// Keep in sync with models/Blog.ts and lib/blog-api.ts
export const BLOG_LIMITS = {
  title: 60,
  excerpt: 155,
  keywords: 10,
  keyword_length: 50,
  payload_bytes: 200 * 1024,
} as const
