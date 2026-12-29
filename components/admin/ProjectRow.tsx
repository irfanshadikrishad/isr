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
import { FolderCog, FolderMinus, LinkHorizontalOff } from 'lucide-react'
import Image from 'next/image'
import { useState, useTransition } from 'react'

const field =
  'w-full rounded border border-foreground-lite/25 bg-transparent px-3 py-2 mt-1 outline-none'
const button =
  'rounded border border-foreground-lite/20 px-3 py-1.5 text-sm disabled:opacity-50 cursor-pointer'

const TEXT_FIELDS = [
  ['title', 'Title'],
  ['subTitle', 'Subtitle'],
  ['imageSrc', 'Image source'],
  ['imageAlt', 'Image alt text'],
] as const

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

  const error_message = error && (
    <p role='alert' className='text-sm text-red-600'>
      {error}
    </p>
  )

  return (
    <div className='border-foreground-lite/15 rounded-md border-1 p-4'>
      <div className='flex flex-col gap-4'>
        <Image
          src={project.imageSrc}
          alt={project.imageAlt}
          width={400}
          height={200}
          unoptimized
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          className='h-50 w-full rounded-md object-cover'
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
                <input
                  required
                  className={field}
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
                className={field}
                value={achievements}
                onChange={(e) => set_achievements(e.target.value)}
              />
            </label>

            <fieldset className='space-y-2'>
              <legend className='text-sm'>Links</legend>
              {draft.links.map((link, index) => (
                <div key={index} className='flex flex-wrap gap-2'>
                  <select
                    aria-label='Link type'
                    className={`${field} sm:w-40`}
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
                    className={`${field} flex-1`}
                    value={link.url}
                    onChange={(e) => set_link(index, { url: e.target.value })}
                  />
                  <button
                    type='button'
                    className={button}
                    onClick={() =>
                      set_draft({
                        ...draft,
                        links: draft.links.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <LinkHorizontalOff size={18} className='shrink-0' />
                  </button>
                </div>
              ))}
              <button
                type='button'
                className={button}
                disabled={draft.links.length >= 10}
                onClick={() =>
                  set_draft({
                    ...draft,
                    links: [
                      ...draft.links,
                      { type: PROJECT_LINK_TYPES[0], url: '' },
                    ],
                  })
                }
              >
                add link
              </button>
            </fieldset>

            <label className='flex items-center gap-2 text-sm'>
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
              <button
                type='button'
                disabled={pending}
                className={button}
                onClick={close}
              >
                Cancel
              </button>
              <button type='submit' disabled={pending} className={button}>
                {pending ? 'saving…' : 'save changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
