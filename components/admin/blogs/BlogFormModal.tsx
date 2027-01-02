'use client'

import Modal from '@/components/admin/Modal'
import Button from '@/components/shared/Button'
import Loader from '@/components/shared/Loader'
import { type BlogInput, error_message } from '@/lib/blog-client'
import { BLOG_LIMITS } from '@/lib/blog-limits'
import { Check, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import rehypeSanitize from 'rehype-sanitize'
import './md-editor.css'

// The editor needs the DOM, so skip server rendering
const MDEditor = dynamic(() => import('@uiw/react-md-editor'), {
  ssr: false,
  loading: () => <Loader />,
})

const FIELD_CLASS =
  'border-foreground-lite/20 mt-1 w-full rounded-md border bg-transparent px-3 py-2 outline-none'

const EMPTY: BlogInput = {
  title: '',
  excerpt: '',
  body: '',
  keywords: [],
  isActive: true,
}

type Props = {
  heading: string
  initial?: BlogInput
  on_submit: (input: BlogInput) => Promise<void>
  on_close: () => void
}

function Counter({
  value,
  max,
  unit = '',
}: {
  value: number
  max: number
  unit?: string
}) {
  return (
    <span className={`text-xs ${value > max ? 'text-red-500' : 'opacity-60'}`}>
      {value}/{max}
      {unit}
    </span>
  )
}

export default function BlogFormModal({
  heading,
  initial = EMPTY,
  on_submit,
  on_close,
}: Props) {
  const [form, setForm] = useState(initial)
  const [keywordText, setKeywordText] = useState(initial.keywords.join(', '))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmDiscard, setConfirmDiscard] = useState(false)

  const update = (changes: Partial<BlogInput>) =>
    setForm((prev) => ({ ...prev, ...changes }))

  const keywords = [
    ...new Set(
      keywordText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
    ),
  ]
  const input: BlogInput = { ...form, keywords }
  const bytes = new TextEncoder().encode(JSON.stringify(input)).length
  const is_dirty =
    JSON.stringify(form) !== JSON.stringify(initial) ||
    keywordText !== initial.keywords.join(', ')

  const validate = () => {
    if (!form.title.trim()) return 'Title is required'
    if (!form.excerpt.trim()) return 'Excerpt is required'
    if (!form.body.trim()) return 'Body is required'
    if (form.title.length > BLOG_LIMITS.title) return 'Title is too long'
    if (form.excerpt.length > BLOG_LIMITS.excerpt) return 'Excerpt is too long'
    if (keywords.length > BLOG_LIMITS.keywords) return 'Too many keywords'
    if (keywords.some((k) => k.length > BLOG_LIMITS.keyword_length)) {
      return `Each keyword can be up to ${BLOG_LIMITS.keyword_length} characters`
    }
    if (bytes > BLOG_LIMITS.payload_bytes) return 'Blog is too large'
    return ''
  }

  const request_close = () => {
    if (saving) return
    if (is_dirty) setConfirmDiscard(true)
    else on_close()
  }

  const save = async () => {
    if (saving) return
    const problem = validate()
    setError(problem)
    if (problem) return

    setSaving(true)
    try {
      await on_submit(input)
    } catch (err) {
      setError(error_message(err))
      setSaving(false)
    }
  }

  return (
    <Modal title={heading} size='lg' on_close={request_close} locked={saving}>
      {/* disables every control inside while saving */}
      <fieldset disabled={saving} className='flex min-w-0 flex-col gap-4'>
        <label className='block'>
          <span className='flex justify-between'>
            Title <Counter value={form.title.length} max={BLOG_LIMITS.title} />
          </span>
          <input
            className={FIELD_CLASS}
            value={form.title}
            maxLength={BLOG_LIMITS.title}
            onChange={(e) => update({ title: e.target.value })}
          />
        </label>

        <label className='block'>
          <span className='flex justify-between'>
            Excerpt{' '}
            <Counter value={form.excerpt.length} max={BLOG_LIMITS.excerpt} />
          </span>
          <textarea
            className={FIELD_CLASS}
            rows={3}
            value={form.excerpt}
            maxLength={BLOG_LIMITS.excerpt}
            onChange={(e) => update({ excerpt: e.target.value })}
          />
        </label>

        <label className='block'>
          <span className='flex justify-between'>
            Keywords (comma separated)
            <Counter value={keywords.length} max={BLOG_LIMITS.keywords} />
          </span>
          <input
            className={FIELD_CLASS}
            value={keywordText}
            onChange={(e) => setKeywordText(e.target.value)}
          />
        </label>

        <div className='blog-editor'>
          <div className='mb-1 flex justify-between'>
            <span>Body</span>
            <Counter
              value={Math.ceil(bytes / 1024)}
              max={BLOG_LIMITS.payload_bytes / 1024}
              unit=' KB'
            />
          </div>
          <MDEditor
            value={form.body}
            onChange={(value) => update({ body: value ?? '' })}
            height={320}
            preview='edit'
            textareaProps={{ 'aria-label': 'Body', 'disabled': saving }}
            // fullscreen misbehaves inside a dialog
            commandsFilter={(command) =>
              command.name === 'fullscreen' ? false : command
            }
            // the preview renders raw HTML, so sanitize it
            previewOptions={{ rehypePlugins: [[rehypeSanitize]] }}
          />
        </div>

        <label className='flex items-center gap-2'>
          <input
            type='checkbox'
            checked={form.isActive}
            onChange={(e) => update({ isActive: e.target.checked })}
          />
          Published
        </label>

        {error && (
          <p role='alert' className='text-sm text-red-500'>
            {error}
          </p>
        )}

        {confirmDiscard ? (
          <div role='alert' className='flex flex-wrap items-center gap-2'>
            <span>Discard unsaved changes?</span>
            <Button title='discard' variant='secondary' onClick={on_close} />
            <Button
              title='keep editing'
              variant='secondary'
              onClick={() => setConfirmDiscard(false)}
            />
          </div>
        ) : (
          <div className='flex gap-2'>
            <Button
              title='close'
              variant='secondary'
              icon={X}
              iconPosition='left'
              onClick={request_close}
            />
            <Button
              title={saving ? 'saving...' : 'save'}
              variant='secondary'
              icon={Check}
              iconPosition='left'
              onClick={save}
            />
          </div>
        )}
      </fieldset>
    </Modal>
  )
}
