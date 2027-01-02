'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'

type ModalProps = {
  title: string
  on_close: () => void
  locked?: boolean // blocks Escape while a request is running
  size?: 'md' | 'lg'
  children: ReactNode
}

const WIDTHS = {
  md: 'w-[min(32rem,calc(100%-2rem))]',
  lg: 'w-[min(56rem,calc(100%-2rem))]',
}

// Mount to open, unmount to close
export default function Modal({
  title,
  on_close,
  locked = false,
  size = 'md',
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const title_id = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal() // focus trap, inert background and backdrop are built in
    return () => dialog.close() // also returns focus to the trigger button
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={title_id}
      onCancel={(event) => {
        event.preventDefault()
        if (!locked) on_close()
      }}
      // The browser can force-close (e.g. Escape twice). Reopen and let the
      // parent decide, so unsaved work is not lost. The open check ignores
      // the close/reopen cycle of React Strict Mode.
      onClose={(event) => {
        const dialog = event.currentTarget
        if (dialog.open) return
        dialog.showModal()
        if (!locked) on_close()
      }}
      className={`bg-background text-foreground border-foreground-lite/10 m-auto max-h-[90dvh] overflow-y-auto overscroll-contain rounded-md border p-5 backdrop:bg-black/60 ${WIDTHS[size]}`}
    >
      <h2 id={title_id} className='mb-4 text-lg font-semibold'>
        {title}
      </h2>
      {children}
    </dialog>
  )
}
