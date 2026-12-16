export default function TestimonialCardSkeleton() {
  return (
    <div
      className='bg-secondary flex h-60 animate-pulse flex-col rounded-md p-4'
      aria-hidden='true'
    >
      <div className='flex items-center justify-between gap-5'>
        <div className='bg-foreground-lite/10 h-9 w-9 rounded-md' />
        <div className='bg-foreground-lite/10 h-8 w-28 rounded-md' />
      </div>
      <div className='mt-6 space-y-2'>
        <div className='bg-foreground-lite/10 h-4 w-full rounded' />
        <div className='bg-foreground-lite/10 h-4 w-full rounded' />
        <div className='bg-foreground-lite/10 h-4 w-full rounded' />
        <div className='bg-foreground-lite/10 h-4 w-2/3 rounded' />
      </div>
      <div className='mt-6 space-y-1.5 pl-3'>
        <div className='bg-foreground-lite/10 h-4 w-28 rounded' />
        <div className='bg-foreground-lite/10 h-3 w-20 rounded' />
      </div>
    </div>
  )
}
