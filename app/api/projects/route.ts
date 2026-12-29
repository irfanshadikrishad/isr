//app/api/projects/route.ts
import { get_projects_page, parse_offset } from '@/lib/projects'
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  let offset: number

  try {
    offset = parse_offset(request.nextUrl.searchParams.get('cursor'))
  } catch {
    return NextResponse.json({ error: 'Invalid cursor' }, { status: 400 })
  }

  try {
    const page = await get_projects_page(offset)
    return NextResponse.json(page)
  } catch (error) {
    console.error('[api/projects] failed to load projects', error)
    return NextResponse.json(
      { error: 'Failed to load projects' },
      { status: 500 }
    )
  }
}
