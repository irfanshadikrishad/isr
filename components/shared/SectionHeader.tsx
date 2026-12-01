export default function SectionHeader({
  title,
  subtitle,
}: {
  title: string
  subtitle: string
}) {
  return (
    <div>
      <h1 className='gradient-txt flex items-center text-2xl font-semibold'>
        {'//ㅤ'}
        <span className='line-clamp-2 min-w-0'>{title ?? '//'}</span>
      </h1>
      <p className='text-foreground-lite line-clamp-2 min-w-0'>
        {subtitle ?? '//'}
      </p>
    </div>
  )
}
