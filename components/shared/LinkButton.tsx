import { add_utm_source } from '@/utils/links'
import { type LucideIcon } from 'lucide-react'
import Link from 'next/link'

type Props = {
  link: string
  title: string
  v2?: boolean
  icon?: LucideIcon
  iconPosition?: 'left' | 'right'
  internal?: boolean
}

export default function LinkButton({
  link,
  title,
  v2,
  icon: Icon,
  iconPosition = 'left',
  internal = false,
}: Props) {
  return (
    <Link
      href={internal ? link : add_utm_source(link)}
      target={internal ? '_self' : '_blank'}
      rel='noopener noreferrer'
      className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm lowercase ${
        Icon && iconPosition === 'right' ? 'flex-row-reverse' : ''
      } ${v2 ? 'bg-secondary text-primary' : 'gradient-btn text-background'}`}
    >
      {Icon ? (
        <Icon size={14} className='shrink-0 translate-y-[0.5px]' />
      ) : null}
      {title ?? 'live'}
    </Link>
  )
}
