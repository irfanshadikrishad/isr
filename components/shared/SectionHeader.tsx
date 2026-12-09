import { Hash } from 'lucide-react'

export default function SectionHeader({
  id,
  title,
  subtitle,
}: {
  id?: string
  title: string
  subtitle?: string
}) {
  return (
    <div id={id || undefined}>
      <h1 className='gradient-txt flex items-center text-2xl font-semibold'>
        <span className='line-clamp-2 flex min-w-0 items-center gap-2 capitalize'>
          <Hash size={25} strokeWidth={3} className='text-primary' /> {title}
        </span>
      </h1>
      {subtitle && (
        <p className='text-foreground-lite line-clamp-2 min-w-0 normal-case'>
          {subtitle}
        </p>
      )}
    </div>
  )
}
