'use client'

import Modal from '@/components/admin/Modal'
import Button from '@/components/shared/Button'
import Loader from '@/components/shared/Loader'
import { blog_request, type BlogInput, error_message } from '@/lib/blog-client'
import { useEffect, useState } from 'react'
import BlogFormModal from './BlogFormModal'

type Props = {
  slug: string
  on_saved: () => void
  on_close: () => void
}

// Loads the full blog first, because the list has no body
export default function EditBlog({ slug, on_saved, on_close }: Props) {
  const [blog, setBlog] = useState<BlogInput | null>(null)
  const [error, setError] = useState('')
  const url = encodeURIComponent(slug)

  useEffect(() => {
    const controller = new AbortController()

    blog_request<{ blog: BlogInput }>(`/api/admin/blogs/${url}`, {
      signal: controller.signal,
    })
      .then((data) =>
        setBlog({ ...data.blog, keywords: data.blog.keywords ?? [] })
      )
      .catch((err) => {
        if (!controller.signal.aborted) setError(error_message(err))
      })

    return () => controller.abort()
  }, [url])

  const save = async (input: BlogInput) => {
    await blog_request(`/api/blogs/${url}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    })
    on_saved()
  }

  if (blog) {
    return (
      <BlogFormModal
        heading='Edit blog'
        initial={blog}
        on_submit={save}
        on_close={on_close}
      />
    )
  }

  return (
    <Modal title='Edit blog' on_close={on_close}>
      {error ? (
        <p role='status' className='mb-4'>
          {error}
        </p>
      ) : (
        <Loader />
      )}
      <Button title='close' variant='secondary' onClick={on_close} />
    </Modal>
  )
}
