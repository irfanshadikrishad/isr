import { ApiError, handle_error, require_admin } from '@/lib/blog-api'
import { connect_database } from '@/lib/database'
import { Blog } from '@/models/Blog'
import { unstable_rethrow } from 'next/navigation'
import { type NextRequest, NextResponse } from 'next/server'

type Context = { params: Promise<{ slug: string }> }

// Full blog (draft or published) for the edit form
export async function GET(request: NextRequest, { params }: Context) {
  const { slug } = await params

  try {
    await require_admin(request)

    await connect_database()
    const blog = await Blog.findOne({ slug: slug.toLowerCase() })
      .select('-_id title excerpt body keywords isActive')
      .lean()
    if (!blog) throw new ApiError(404, 'Blog not found')

    return NextResponse.json({ blog })
  } catch (error) {
    unstable_rethrow(error)
    return handle_error(error)
  }
}
