export default function ProjectCardSkeleton() {
  return (
    <div className='animate-pulse' aria-hidden='true'>
      <div className='bg-secondary aspect-video w-full rounded-md' />
      <div className='space-y-2 py-4'>
        <div className='bg-secondary h-5 w-3/4 rounded' />
        <div className='bg-secondary h-4 w-full rounded' />
        <div className='bg-secondary h-4 w-5/6 rounded' />
        <div className='flex gap-1 pt-3'>
          <div className='bg-secondary h-7 w-20 rounded-md' />
          <div className='bg-secondary h-7 w-20 rounded-md' />
        </div>
      </div>
    </div>
  )
}
