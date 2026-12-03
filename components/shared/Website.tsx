import { add_utm_source } from '@/utils/links'
import { Globe, Play, type LucideIcon } from 'lucide-react'
import Link from 'next/link'

type Props = { link: string; type: string; v2?: boolean; icon?: LucideIcon }

export default function Website({
  link,
  type,
  v2,
  icon: Icon = type === 'play-store' ? Play : Globe,
}: Props) {
  return (
    <Link
      href={add_utm_source(link)}
      target='_blank'
      rel='noopener noreferrer'
      className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm lowercase ${
        v2 ? 'bg-secondary text-primary' : 'gradient-btn text-background'
      }`}
    >
      <Icon size={14} className='shrink-0 translate-y-[0.5px]' />
      {type}
    </Link>
  )
}
