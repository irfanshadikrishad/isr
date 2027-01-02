'use client'

import Button from '@/components/shared/Button'
import { blog_request, type BlogInput } from '@/lib/blog-client'
import { Feather } from 'lucide-react'
import { useState } from 'react'
import BlogFormModal from './BlogFormModal'

export default function CreateBlog({ on_created }: { on_created: () => void }) {
  const [open, setOpen] = useState(false)

  const create = async (input: BlogInput) => {
    await blog_request('/api/blogs', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    setOpen(false)
    on_created()
  }

  return (
    <>
      <Button
        title='new blog'
        variant='secondary'
        icon={Feather}
        iconPosition='right'
        onClick={() => setOpen(true)}
      />
      {open && (
        <BlogFormModal
          heading='New blog'
          on_submit={create}
          on_close={() => setOpen(false)}
        />
      )}
    </>
  )
}
