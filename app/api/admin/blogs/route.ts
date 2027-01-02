import { handle_error, require_admin } from '@/lib/blog-api'
import { connect_database } from '@/lib/database'
import { Blog } from '@/models/Blog'
import { unstable_rethrow } from 'next/navigation'
import { type NextRequest, NextResponse } from 'next/server'

const PAGE_SIZE = 10
const MAX_PAGE = 10_000

// Admin list: includes drafts and is never cached
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  try {
    await require_admin(request)

    const requested = Number(searchParams.get('page'))
    const page =
      Number.isInteger(requested) && requested > 0
        ? Math.min(requested, MAX_PAGE)
        : 1

    await connect_database()
    const [blogs, total] = await Promise.all([
      Blog.find()
        .select('-_id slug title excerpt isActive')
        .sort({ _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Blog.countDocuments(),
    ])

    return NextResponse.json({
      blogs,
      total,
      total_pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    })
  } catch (error) {
    unstable_rethrow(error)
    return handle_error(error)
  }
}
