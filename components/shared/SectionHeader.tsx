export default function SectionHeader({
  id,
  title,
  subtitle,
}: {
  id: string
  title: string
  subtitle: string
}) {
  return (
    <div id={id}>
      <h1 className='gradient-txt flex items-center text-2xl font-semibold'>
        <span className='line-clamp-2 min-w-0'>
          {title ? `// ${title}` : '//'}
        </span>
      </h1>
      <p className='text-foreground-lite line-clamp-2 min-w-0'>
        {subtitle ?? '//'}
      </p>
    </div>
  )
}
