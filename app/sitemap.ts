import { MetadataRoute } from 'next'

const SITE = 'https://irfanshadikrishad.dev'

// Bump this when page content meaningfully changes
const LAST_MODIFIED = new Date('2026-12-05')

const PAGES: ReadonlyArray<{ path: string; priority: number }> = [
  { path: '', priority: 1 },
  { path: '/projects', priority: 1 },
  { path: '/services', priority: 1 },
  { path: '/about', priority: 1 },
  { path: '/contact', priority: 1 },
  { path: '/hostinger', priority: 0.7 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, priority }): MetadataRoute.Sitemap[number] => ({
    url: `${SITE}${path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: 'weekly',
    priority,
  }))
}
