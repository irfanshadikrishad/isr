import { getUserForRequest } from '@/lib/dal'
import {
  MAIL_DEFAULT_LIMIT,
  MAIL_MAX_LIMIT,
  type MailPageOptions,
} from '@/lib/mailer'
import { MAX_BODY_BYTES } from '@/utils/constants'
import { reply } from '@/utils/request'
import { NextResponse } from 'next/server'
import 'server-only'

type MailPage = { data: readonly { id: string }[]; has_more: boolean }

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Shared handler for paginated mail list routes: auth, body validation, one
 * page from `fetch_page`, and the { mails, has_more, next_cursor } response.
 * Unexpected errors propagate: the caller logs them and answers 500.
 *
 * Body (optional): { limit?: number (1-100), after?: string (previous page's last mail id) }
 */
export async function mail_page_response(
  request: Request,
  fetch_page: (options: MailPageOptions) => Promise<MailPage | null>
): Promise<NextResponse> {
  const user = await getUserForRequest()
  if (!user?._id) {
    return reply('Invalid user', 401)
  }

  // The body is optional: an empty body means "first page, default size"
  const text = await request.text()
  if (text.length > MAX_BODY_BYTES) {
    return reply('Request body too large', 413)
  }
  let body: { limit?: unknown; after?: unknown } = {}
  if (text) {
    try {
      const parsed: unknown = JSON.parse(text)
      if (parsed && typeof parsed === 'object') body = parsed
    } catch {
      return reply('Invalid request body', 400)
    }
  }

  let limit = MAIL_DEFAULT_LIMIT
  if (body.limit !== undefined) {
    if (
      typeof body.limit !== 'number' ||
      !Number.isInteger(body.limit) ||
      body.limit < 1 ||
      body.limit > MAIL_MAX_LIMIT
    ) {
      return reply(`limit must be an integer from 1 to ${MAIL_MAX_LIMIT}`, 400)
    }
    limit = body.limit
  }

  let after: string | undefined
  if (body.after !== undefined && body.after !== null) {
    if (typeof body.after !== 'string' || !UUID_PATTERN.test(body.after)) {
      return reply('Invalid cursor', 400)
    }
    after = body.after
  }

  const page = await fetch_page({ limit, after })
  if (!page) {
    // Not a 200: otherwise a failed fetch looks like an empty inbox
    return reply('Could not load emails', 502)
  }

  const mails = Array.isArray(page.data) ? page.data : []
  const has_more = Boolean(page.has_more) && mails.length > 0
  const next_cursor = has_more ? mails[mails.length - 1].id : null

  return NextResponse.json(
    { mails, has_more, next_cursor },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  )
}
