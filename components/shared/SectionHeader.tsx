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
    <div id={id || undefined} className='flex items-start gap-3 md:gap-4'>
      <div className='min-w-0'>
        <Heading className='gradient-txt line-clamp-2 text-2xl font-semibold tracking-tight capitalize lowercase underline underline-offset-5 md:text-3xl'>
          {title}
        </Heading>
        {subtitle && (
          <p className='text-foreground-lite mt-1 line-clamp-2 text-sm md:text-base'>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
