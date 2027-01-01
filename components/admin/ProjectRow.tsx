'use client'

import { delete_project, update_project } from '@/actions/admin-projects'
import Modal from '@/components/admin/Modal'
import Button from '@/components/shared/Button'
import { toaster_failed, toaster_success } from '@/lib/toaster'
import {
  type ActionResult,
  type AdminProject,
  PROJECT_LINK_TYPES,
  type ProjectInput,
  type ProjectLinkType,
} from '@/types/projects'
import {
  Check,
  FolderCog,
  FolderMinus,
  LinkHorizontalOff,
  X,
} from 'lucide-react'
import Image from 'next/image'
import { useState, useTransition } from 'react'

const field =
  'w-full rounded border border-foreground-lite/15 bg-transparent px-3 py-2 outline-none'
const button =
  'rounded border border-foreground-lite/20 px-3 py-1.5 text-sm disabled:opacity-50 cursor-pointer'

const TEXT_FIELDS = [
  ['title', 'Title'],
  ['subTitle', 'Subtitle'],
  ['imageSrc', 'Image source'],
  ['imageAlt', 'Image alt text'],
] as const

const FALLBACK_IMAGE = '/isr.svg'

type Mode = 'view' | 'edit' | 'delete'

export default function ProjectRow({
  project,
  eager = false,
}: {
  project: AdminProject
  eager?: boolean
}) {
  const [mode, set_mode] = useState<Mode>('view')
  const [draft, set_draft] = useState<ProjectInput>(project)
  const [achievements, set_achievements] = useState('')
  const [error, set_error] = useState('')
  const [pending, start_transition] = useTransition()
  // Remembers which URL failed, so a newly saved URL gets a fresh attempt
  const [failed_src, set_failed_src] = useState('')
  const image_src =
    failed_src === project.imageSrc ? FALLBACK_IMAGE : project.imageSrc

  function open(next: Mode) {
    set_draft(project)
    set_achievements(project.achivements.join('\n'))
    set_error('')
    set_mode(next)
  }

  const close = () => open('view')

  function run(action: () => Promise<ActionResult>, success_msg: string) {
    set_error('')
    start_transition(async () => {
      try {
        const result = await action()
        if (result.ok) {
          set_mode('view')
          toaster_success(success_msg)
        } else {
          // Shown inside the modal: toasts render behind a modal dialog
          set_error(result.error)
        }
      } catch {
        set_error('Request failed. Check your connection and sign-in.')
        toaster_failed('Request failed')
      }
    })
  }

  function set_link(
    index: number,
    patch: Partial<ProjectInput['links'][number]>
  ) {
    set_draft((d) => ({
      ...d,
      links: d.links.map((l, i) => (i === index ? { ...l, ...patch } : l)),
    }))
  }

  function add_link() {
    set_draft((d) => ({
      ...d,
      links: [...d.links, { type: PROJECT_LINK_TYPES[0], url: '' }],
    }))
  }

  function remove_link(index: number) {
    set_draft((d) => ({
      ...d,
      links: d.links.filter((_, i) => i !== index),
    }))
  }

  const error_message = error && (
    <p role='alert' className='text-sm text-red-600'>
      {error}
    </p>
  )

  return (
    <div className='border-foreground-lite/15 rounded-md border-1 p-4'>
      <div className='flex flex-col gap-4'>
        <Image
          src={image_src}
          alt={project.imageAlt}
          width={400}
          height={200}
          unoptimized
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          className='h-50 w-full rounded-md object-cover'
          onError={() => set_failed_src(project.imageSrc)}
        />
        <div className='min-w-0 flex-1'>
          <h3 className='truncate font-semibold'>{project.title}</h3>
          <p className='truncate text-sm opacity-70'>{project.subTitle}</p>
          {!project.isActive && <p className='text-sm'>Hidden from site</p>}
        </div>
        <div className='flex gap-2'>
          <Button
            variant='secondary'
            title='edit'
            type='button'
            onClick={() => open('edit')}
            icon={FolderCog}
          />
          <Button
            variant='secondary'
            title='delete'
            type='button'
            onClick={() => open('delete')}
            icon={FolderMinus}
          />
        </div>
      </div>

      {mode === 'delete' && (
        <Modal title='Delete project' on_close={close} locked={pending}>
          <div className='space-y-4'>
            <p className='text-sm break-words'>
              Delete “{project.title}” permanently? This can’t be undone.
            </p>
            {error_message}
            <div className='flex justify-end gap-2'>
              {/* First focusable element, so Enter defaults to the safe choice */}
              <button
                type='button'
                disabled={pending}
                className={button}
                onClick={close}
              >
                keep project
              </button>
              <button
                type='button'
                disabled={pending}
                className={`${button} text-red-600`}
                onClick={() =>
                  run(() => delete_project(project.id), 'Project deleted')
                }
              >
                {pending ? 'deleting…' : 'delete project'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {mode === 'edit' && (
        <Modal title='Edit project' on_close={close} locked={pending}>
          <form
            className='space-y-3'
            onSubmit={(event) => {
              event.preventDefault()
              run(
                () =>
                  update_project(project.id, {
                    ...draft,
                    achivements: achievements.split('\n'),
                  }),
                'project saved'
              )
            }}
          >
            {TEXT_FIELDS.map(([key, label]) => (
              <label key={key} className='block text-sm'>
                {label}
                <span className='text-primary'>*</span>
                <input
                  required
                  className={`${field} mt-1`}
                  value={draft[key]}
                  onChange={(e) =>
                    set_draft({ ...draft, [key]: e.target.value })
                  }
                />
              </label>
            ))}

            <label className='block text-sm'>
              Achievements (one per line)
              <textarea
                rows={4}
                className={`${field} mt-1`}
                value={achievements}
                onChange={(e) => set_achievements(e.target.value)}
              />
            </label>

            <fieldset className='space-y-2'>
              <legend className='mb-1 text-sm'>Links</legend>
              {draft.links.map((link, index) => (
                <div
                  key={index}
                  className='grid grid-cols-[8rem_minmax(0,1fr)_2.5rem] items-center gap-2'
                >
                  <select
                    aria-label='Link type'
                    className={`${field} h-10 py-0`}
                    value={link.type}
                    onChange={(e) =>
                      set_link(index, {
                        type: e.target.value as ProjectLinkType,
                      })
                    }
                  >
                    {PROJECT_LINK_TYPES.map((type) => (
                      <option key={type} value={type} className='bg-secondary'>
                        {type}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type='url'
                    aria-label='Link URL'
                    className={`${field} h-10 py-0`}
                    value={link.url}
                    onChange={(e) => set_link(index, { url: e.target.value })}
                  />
                  <button
                    type='button'
                    aria-label='Remove link'
                    title='Remove link'
                    className='border-foreground-lite/25 flex size-10 cursor-pointer items-center justify-center rounded border'
                    onClick={() => remove_link(index)}
                  >
                    <LinkHorizontalOff size={18} aria-hidden='true' />
                  </button>
                </div>
              ))}
              <button
                type='button'
                className={button}
                disabled={draft.links.length >= 10}
                onClick={add_link}
              >
                add link
              </button>
            </fieldset>

            <label className='flex cursor-pointer items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={draft.isActive}
                onChange={(e) =>
                  set_draft({ ...draft, isActive: e.target.checked })
                }
              />
              Show on site
            </label>

            {error_message}

            <div className='flex justify-end gap-2'>
              <Button
                variant='secondary'
                type='button'
                disabled={pending}
                icon={X}
                iconPosition='left'
                onClick={close}
              >
                Cancel
              </Button>
              <Button
                variant='secondary'
                icon={Check}
                iconPosition='left'
                type='submit'
                disabled={pending}
              >
                {pending ? 'saving…' : 'save changes'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
