'use client'

import CreateBlog from '@/components/admin/blogs/CreateBlog'
import DeleteBlog from '@/components/admin/blogs/DeleteBlog'
import EditBlog from '@/components/admin/blogs/EditBlog'
import Button from '@/components/shared/Button'
import Loader from '@/components/shared/Loader'
import SectionHeader from '@/components/shared/SectionHeader'
import {
  type AdminBlog,
  blog_request,
  type BlogList,
  error_message,
} from '@/lib/blog-client'
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'

type Action = { type: 'edit' | 'delete'; blog: AdminBlog }

export default function AdminBlogs() {
  const [page, setPage] = useState(1)
  const [version, setVersion] = useState(0) // bump to refetch
  const [data, setData] = useState<BlogList | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [action, setAction] = useState<Action | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const result = await blog_request<BlogList>(
          `/api/admin/blogs?page=${page}`,
          {
            signal: controller.signal,
          }
        )
        // e.g. the last blog on the last page was deleted
        if (page > result.total_pages) {
          setPage(result.total_pages)
          return
        }
        setData(result)
      } catch (err) {
        if (controller.signal.aborted) return
        setError(error_message(err))
      }
      setLoading(false)
    }

    load()
    return () => controller.abort()
  }, [page, version])

  const close = () => setAction(null)
  const reload = () => setVersion((v) => v + 1)
  const done = () => {
    close()
    reload()
  }
  const go_to = (next: number) => {
    if (!loading && data && next >= 1 && next <= data.total_pages) setPage(next)
  }

  return (
    <main>
      <SectionHeader title='Blogs' />
      <section className='mt-4'>
        <CreateBlog
          on_created={() => {
            setPage(1)
            reload()
          }}
        />

        {error && (
          <div role='alert' className='mt-4 flex items-center gap-2'>
            <span className='text-red-500'>{error}</span>
            <Button title='retry' variant='secondary' onClick={reload} />
          </div>
        )}
        {loading && (
          <p role='status' className='mt-4'>
            <Loader />
          </p>
        )}
        {!loading && !error && data?.total === 0 && (
          <p className='text-foreground-lite mt-4'>No blogs yet.</p>
        )}

        <ul className='mt-4 flex flex-col gap-3' aria-busy={loading}>
          {data?.blogs.map((blog) => (
            <li
              key={blog.slug}
              className='border-foreground-lite/10 flex flex-wrap items-center justify-between gap-3 rounded-md border p-4'
            >
              <div className='min-w-0 flex-1'>
                <h3 className='text-primary font-semibold break-words'>
                  {blog.title}
                  {!blog.isActive && (
                    <span className='ml-2 text-xs opacity-60'>(draft)</span>
                  )}
                </h3>
                <p className='text-xs break-words opacity-70'>{blog.slug}</p>
                <p className='text-sm break-words opacity-70'>{blog.excerpt}</p>
              </div>
              <div className='flex gap-2'>
                <Button
                  title='edit'
                  variant='secondary'
                  icon={Pencil}
                  iconPosition='left'
                  onClick={() => setAction({ type: 'edit', blog })}
                />
                <Button
                  title='delete'
                  variant='secondary'
                  icon={Trash2}
                  iconPosition='left'
                  onClick={() => setAction({ type: 'delete', blog })}
                />
              </div>
            </li>
          ))}
        </ul>

        {data && data.total_pages > 1 && (
          <nav
            aria-label='Pagination'
            className='mt-4 flex items-center justify-center gap-3'
          >
            <Button
              title='previous'
              variant='secondary'
              icon={ChevronLeft}
              iconPosition='left'
              onClick={() => go_to(page - 1)}
            />
            <span className='text-sm'>
              {page} / {data.total_pages}
            </span>
            <Button
              title='next'
              variant='secondary'
              icon={ChevronRight}
              iconPosition='right'
              onClick={() => go_to(page + 1)}
            />
          </nav>
        )}

        {action?.type === 'edit' && (
          <EditBlog slug={action.blog.slug} on_saved={done} on_close={close} />
        )}
        {action?.type === 'delete' && (
          <DeleteBlog
            slug={action.blog.slug}
            title={action.blog.title}
            on_deleted={done}
            on_close={close}
          />
        )}
      </section>
    </main>
  )
}
