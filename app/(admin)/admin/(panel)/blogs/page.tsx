'use client'
import Modal from '@/components/admin/Modal'
import Button from '@/components/shared/Button'
import SectionHeader from '@/components/shared/SectionHeader'
import { Check, Feather, X } from 'lucide-react'
import { useState } from 'react'

export default function AdminBlogs() {
  const [openNew, setOpenNew] = useState(false)
  const close = () => setOpenNew(false)

  return (
    <main>
      <SectionHeader title='Blogs' />
      <section className='mt-4'>
        <Button
          title='new blog'
          variant='secondary'
          icon={Feather}
          iconPosition='right'
          onClick={() => {
            setOpenNew(true)
          }}
        />
        {openNew && (
          <Modal title='New blog' on_close={close}>
            <div className='flex gap-2'>
              <Button
                title='close'
                onClick={close}
                variant='secondary'
                icon={X}
                iconPosition='left'
              />
              <Button
                title='save'
                variant='secondary'
                icon={Check}
                iconPosition='left'
              />
            </div>
          </Modal>
        )}
      </section>
    </main>
  )
}
