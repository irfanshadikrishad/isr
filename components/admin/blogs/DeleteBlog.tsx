'use client'

import Modal from '@/components/admin/Modal'
import Button from '@/components/shared/Button'
import { blog_request, error_message } from '@/lib/blog-client'
import { Trash2, X } from 'lucide-react'
import { useState } from 'react'

type Props = {
  slug: string
  title: string
  on_deleted: () => void
  on_close: () => void
}

export default function DeleteBlog({
  slug,
  title,
  on_deleted,
  on_close,
}: Props) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  const remove = async () => {
    if (deleting) return
    setDeleting(true)
    setError('')
    try {
      await blog_request(`/api/blogs/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      })
      on_deleted()
    } catch (err) {
      setError(error_message(err))
      setDeleting(false)
    }
  }

  return (
    <Modal title='Delete blog' on_close={on_close} locked={deleting}>
      <p className='mb-4 break-words'>
        Delete “{title}”? This cannot be undone.
      </p>
      {error && (
        <p role='alert' className='mb-4 text-sm text-red-500'>
          {error}
        </p>
      )}
      <fieldset disabled={deleting} className='flex gap-2'>
        <Button
          title='cancel'
          variant='secondary'
          icon={X}
          iconPosition='left'
          onClick={on_close}
        />
        <Button
          title={deleting ? 'deleting...' : 'delete'}
          variant='secondary'
          icon={Trash2}
          iconPosition='left'
          onClick={remove}
        />
      </fieldset>
    </Modal>
  )
}
