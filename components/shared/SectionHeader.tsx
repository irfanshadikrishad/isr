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
        <p className='line-clamp-2 flex min-w-0 items-start gap-2 capitalize md:items-center'>
          <Hash
            size={25}
            strokeWidth={3}
            className='text-primary mt-0.5 shrink-0 md:mt-0'
          />{' '}
          <span>{title}</span>
        </p>
      </h1>
      {subtitle && (
        <p className='text-foreground-lite line-clamp-2 min-w-0 normal-case'>
          {subtitle}
        </p>
      )}
    </div>
  )
}
