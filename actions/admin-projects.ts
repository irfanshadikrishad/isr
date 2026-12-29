'use server'

import {
  delete_project_by_id,
  update_project_by_id,
} from '@/lib/admin-projects'
import { requireUser } from '@/lib/dal'
import {
  type ActionResult,
  PROJECT_LINK_TYPES,
  type ProjectInput,
} from '@/types/projects'
import { CACHE_TAGS } from '@/utils/cache-tags'
import { updateTag } from 'next/cache'

const OBJECT_ID = /^[a-f\d]{24}$/i

// Server actions are public endpoints, so every one checks auth itself.
async function assert_admin() {
  const user = await requireUser()
  if (!user) throw new Error('Unauthorized')
}

// Safely reads properties from untrusted input
function as_record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : {}
}

function read_text(value: unknown, label: string, max = 300) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) throw new Error(`${label} is required`)
  if (text.length > max) throw new Error(`${label} is too long`)
  return text
}

// Allows http(s) URLs, and site-relative paths when asked. Blocks javascript: etc.
function read_url(value: unknown, label: string, allow_relative = false) {
  const text = read_text(value, label, 2048)
  if (allow_relative && /^\/(?![\/\\])/.test(text)) return text

  const url = URL.canParse(text) ? new URL(text) : null
  if (url?.protocol !== 'https:' && url?.protocol !== 'http:') {
    throw new Error(`${label} must be a valid http(s) URL`)
  }
  return text
}

// Rebuilds the object field by field, so unknown keys never reach MongoDB
function parse_input(raw: unknown): ProjectInput {
  const data = as_record(raw)
  const { achivements, links } = data

  if (!Array.isArray(achivements) || achivements.length > 30) {
    throw new Error('Achievements must be a list of up to 30 items')
  }
  if (!Array.isArray(links) || links.length > 10) {
    throw new Error('Links must be a list of up to 10 items')
  }

  return {
    title: read_text(data.title, 'Title'),
    subTitle: read_text(data.subTitle, 'Subtitle', 1000),
    imageSrc: read_url(data.imageSrc, 'Image source', true),
    imageAlt: read_text(data.imageAlt, 'Image alt text'),
    achivements: achivements
      .filter(
        (item: unknown): item is string =>
          typeof item === 'string' && item.trim() !== ''
      )
      .map((item) => read_text(item, 'Achievement', 500)),
    links: links.map((item: unknown) => {
      const link = as_record(item)
      const type = PROJECT_LINK_TYPES.find((t) => t === link.type)
      if (!type) throw new Error('Invalid link type')
      return { type, url: read_url(link.url, 'Link URL') }
    }),
    isActive: data.isActive === true,
  }
}

export async function update_project(
  id: string,
  raw: ProjectInput
): Promise<ActionResult> {
  await assert_admin()
  if (typeof id !== 'string' || !OBJECT_ID.test(id)) {
    return { ok: false, error: 'Invalid project id' }
  }

  let input: ProjectInput
  try {
    input = parse_input(raw)
  } catch (error) {
    return { ok: false, error: (error as Error).message }
  }

  try {
    if (!(await update_project_by_id(id, input))) {
      return { ok: false, error: 'Project no longer exists' }
    }
  } catch (error) {
    console.error('[admin-projects] update failed', error)
    return { ok: false, error: 'Could not save the project. Try again.' }
  }

  updateTag(CACHE_TAGS.projects)
  return { ok: true }
}

export async function delete_project(id: string): Promise<ActionResult> {
  await assert_admin()
  if (typeof id !== 'string' || !OBJECT_ID.test(id)) {
    return { ok: false, error: 'Invalid project id' }
  }

  try {
    if (!(await delete_project_by_id(id))) {
      return { ok: false, error: 'Project no longer exists' }
    }
  } catch (error) {
    console.error('[admin-projects] delete failed', error)
    return { ok: false, error: 'Could not delete the project. Try again.' }
  }

  updateTag(CACHE_TAGS.projects)
  return { ok: true }
}
