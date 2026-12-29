import PenStroke from '@/components/shared/PenStroke'

type HeadingLevel = 'h1' | 'h2' | 'h3'

export default function SectionHeader({
  id,
  title,
  subtitle,
  as: Heading = 'h1',
}: {
  id?: string
  title: string
  subtitle?: string
  as?: HeadingLevel
}) {
  return (
    <div id={id || undefined} className='scroll-mt-24'>
      <div className='inline-block max-w-full -rotate-2'>
        <Heading className='text-foreground line-clamp-2 px-1 text-3xl font-black tracking-tighter lowercase italic md:text-4xl'>
          {title}
        </Heading>

        <PenStroke className='-mt-0.5 h-3.5 w-full' />
      </div>

      {subtitle && (
        <p className='text-foreground-lite mt-2 line-clamp-2 max-w-prose text-sm md:text-base'>
          {subtitle}
        </p>
      )}
    </div>
  )
}
