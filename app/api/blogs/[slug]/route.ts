import {
  ApiError,
  handle_error,
  parse_blog_input,
  require_admin,
  revalidate_blog,
} from '@/lib/blog-api'
import { fetch_blog_by_slug } from '@/lib/blogs'
import { connect_database } from '@/lib/database'
import { Blog } from '@/models/Blog'
import { type NextRequest, NextResponse } from 'next/server'

type Context = { params: Promise<{ slug: string }> }

const SLUG_PATTERN = /^[a-z0-9-]{1,60}$/

export async function GET(_request: NextRequest, { params }: Context) {
  const slug = (await params).slug.toLowerCase()

  try {
    // reject junk early, so it never reaches the cache or database
    const blog = SLUG_PATTERN.test(slug) ? await fetch_blog_by_slug(slug) : null
    if (!blog) throw new ApiError(404, 'Blog not found')

    return NextResponse.json({ blog })
  } catch (error) {
    return handle_error(error)
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    await require_admin(request)
    const { slug } = await params
    const input = await parse_blog_input(request, { partial: true })

    await connect_database()
    const blog = await Blog.findOne({ slug: slug.toLowerCase() })
    if (!blog) throw new ApiError(404, 'Blog not found')

    // set + save runs all schema validators
    blog.set(input)
    await blog.save()
    revalidate_blog(blog.slug)

    return NextResponse.json({ blog })
  } catch (error) {
    return handle_error(error)
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  try {
    await require_admin(request)
    const { slug } = await params

    await connect_database()
    const blog = await Blog.findOneAndDelete({ slug: slug.toLowerCase() })
    if (!blog) throw new ApiError(404, 'Blog not found')
    revalidate_blog(blog.slug)

    return new NextResponse(null, { status: 204 })
  } catch (error) {
    return handle_error(error)
  }
}
