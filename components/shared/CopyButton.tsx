'use client'

import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'
import { Check, Copy, type LucideIcon } from 'lucide-react'

type Props = {
  value: string
  title?: string
  copiedTitle?: string
  varient?: 'primary' | 'secondary'
  icon?: LucideIcon
  copiedIcon?: LucideIcon
  iconPosition?: 'left' | 'right'
  preserveCase?: boolean
  ariaLabel?: string
}

export default function CopyButton({
  value,
  title,
  copiedTitle = 'copied',
  varient = 'primary',
  icon: Icon = Copy,
  copiedIcon: CopiedIcon = Check,
  iconPosition = 'left',
  preserveCase = false,
  ariaLabel,
}: Props) {
  const { copied, copy } = useCopyToClipboard()
  const label = title ?? value
  const CurrentIcon = copied ? CopiedIcon : Icon

  return (
    <>
      <button
        type='button'
        onClick={() => copy(value)}
        aria-label={ariaLabel}
        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm ${
          preserveCase ? 'normal-case' : 'lowercase'
        } ${iconPosition === 'right' ? 'flex-row-reverse' : ''} ${
          varient === 'secondary'
            ? 'bg-secondary text-primary'
            : 'gradient-btn text-background'
        }`}
      >
        <CurrentIcon
          size={14}
          aria-hidden='true'
          className='shrink-0 translate-y-[0.5px]'
        />
        {/* Both labels share one grid cell, so the button never changes width */}
        <span className='grid'>
          <span
            className={`col-start-1 row-start-1 ${copied ? 'invisible' : ''}`}
          >
            {label}
          </span>
          <span
            aria-hidden='true'
            className={`col-start-1 row-start-1 ${copied ? '' : 'invisible'}`}
          >
            {copiedTitle}
          </span>
        </span>
      </button>
      <span role='status' aria-live='polite' className='sr-only'>
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </>
  )
}
