export type BlogInput = {
  title: string
  excerpt: string
  body: string
  keywords: string[]
  isActive: boolean
}

export type AdminBlog = {
  slug: string
  title: string
  excerpt: string
  isActive: boolean
}

export type BlogList = {
  blogs: AdminBlog[]
  total: number
  total_pages: number
}

export async function blog_request<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: 'no-store',
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
  })

  if (response.status === 204) return undefined as T

  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error ?? `Request failed (${response.status})`)
  }

  return data as T
}

export function error_message(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong'
}
