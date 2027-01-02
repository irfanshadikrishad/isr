import { getUserForRequest } from '@/lib/dal'
import { Error as MongooseError } from 'mongoose'
import { revalidateTag } from 'next/cache'
import { type NextRequest, NextResponse } from 'next/server'

const MAX_PAYLOAD_BYTES = 200 * 1024
const MAX_KEYWORD_LENGTH = 50
const ALLOWED_FIELDS = ['title', 'excerpt', 'body', 'keywords', 'isActive']

export const BLOGS_TAG = 'blogs'

export type BlogInput = {
  title?: string
  excerpt?: string
  body?: string
  keywords?: string[]
  isActive?: boolean
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

function is_same_origin(request: NextRequest): boolean {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false

  const origin = request.headers.get('origin')
  if (!origin) return true

  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export async function require_admin(request: NextRequest) {
  if (!is_same_origin(request)) throw new ApiError(403, 'Forbidden')

  // reads the session cookie itself, so no argument is needed
  const user = await getUserForRequest()
  if (!user) throw new ApiError(401, 'Unauthorized')

  return user
}

export async function parse_blog_input(
  request: NextRequest,
  { partial }: { partial: boolean }
): Promise<BlogInput> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    throw new ApiError(415, 'Content-Type must be application/json')
  }

  if (Number(request.headers.get('content-length')) > MAX_PAYLOAD_BYTES) {
    throw new ApiError(413, 'Payload too large')
  }

  const raw = await request.text()
  if (Buffer.byteLength(raw) > MAX_PAYLOAD_BYTES) {
    throw new ApiError(413, 'Payload too large')
  }

  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    throw new ApiError(400, 'Invalid JSON')
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError(400, 'Body must be a JSON object')
  }

  const record = data as Record<string, unknown>
  const unknown_fields = Object.keys(record).filter(
    (key) => !ALLOWED_FIELDS.includes(key)
  )
  if (unknown_fields.length) {
    throw new ApiError(400, `Unknown fields: ${unknown_fields.join(', ')}`)
  }

  const input: BlogInput = {}

  for (const field of ['title', 'excerpt', 'body'] as const) {
    const value = record[field]
    if (value === undefined && partial) continue
    if (typeof value !== 'string' || !value.trim()) {
      throw new ApiError(400, `${field} must be a non-empty string`)
    }
    input[field] = value.trim()
  }

  if (record.keywords !== undefined) {
    const { keywords } = record
    const is_valid =
      Array.isArray(keywords) &&
      keywords.every(
        (k) => typeof k === 'string' && k.trim().length <= MAX_KEYWORD_LENGTH
      )

    if (!is_valid) {
      throw new ApiError(
        400,
        `keywords must be strings of up to ${MAX_KEYWORD_LENGTH} chars`
      )
    }
    input.keywords = [
      ...new Set((keywords as string[]).map((k) => k.trim()).filter(Boolean)),
    ]
  }

  if (record.isActive !== undefined) {
    if (typeof record.isActive !== 'boolean') {
      throw new ApiError(400, 'isActive must be a boolean')
    }
    input.isActive = record.isActive
  }

  if (partial && !Object.keys(input).length) {
    throw new ApiError(400, 'Nothing to update')
  }

  return input
}

export function revalidate_blog(slug: string) {
  // expire now, so the admin sees the change on the next read
  revalidateTag(BLOGS_TAG, { expire: 0 })
  revalidateTag(`blog:${slug}`, { expire: 0 })
}

export function handle_error(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }

  if (error instanceof MongooseError.ValidationError) {
    const message = Object.values(error.errors)
      .map((e) => e.message)
      .join(', ')
    return NextResponse.json({ error: message }, { status: 400 })
  }

  if (error instanceof MongooseError.VersionError) {
    return NextResponse.json(
      { error: 'Blog changed, reload and retry' },
      { status: 409 }
    )
  }

  if ((error as { code?: number })?.code === 11000) {
    return NextResponse.json(
      { error: 'A blog with a similar title already exists' },
      { status: 409 }
    )
  }

  console.error('[blog-api]', error)
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
}
