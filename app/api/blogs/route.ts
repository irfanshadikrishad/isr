import {
  ApiError,
  handle_error,
  parse_blog_input,
  require_admin,
  revalidate_blog,
} from '@/lib/blog-api'
import { BLOGS_MAX_PAGE_SIZE, BLOGS_PAGE_SIZE, fetch_blogs } from '@/lib/blogs'
import { connect_database } from '@/lib/database'
import { Blog } from '@/models/Blog'
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  // read request data outside try, so Next.js can detect a dynamic request
  const { searchParams } = request.nextUrl

  try {
    const cursor = searchParams.get('cursor')
    if (cursor !== null && !/^[a-f\d]{24}$/i.test(cursor)) {
      throw new ApiError(400, 'Invalid cursor')
    }

    const limit = Number(searchParams.get('limit') ?? BLOGS_PAGE_SIZE)
    if (!Number.isInteger(limit) || limit < 1 || limit > BLOGS_MAX_PAGE_SIZE) {
      throw new ApiError(
        400,
        `limit must be between 1 and ${BLOGS_MAX_PAGE_SIZE}`
      )
    }

    return NextResponse.json(await fetch_blogs(cursor, limit))
  } catch (error) {
    return handle_error(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    await require_admin(request)
    const input = await parse_blog_input(request, { partial: false })

    await connect_database()
    const blog = await Blog.create(input)
    revalidate_blog(blog.slug)

    return NextResponse.json({ blog }, { status: 201 })
  } catch (error) {
    return handle_error(error)
  }
}
