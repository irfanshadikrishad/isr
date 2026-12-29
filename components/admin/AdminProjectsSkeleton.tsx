import SectionHeader from '@/components/shared/SectionHeader'

export const PROJECT_GRID =
  'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6'

export function AdminProjectsSkeleton() {
  return (
    <main aria-busy='true'>
      <SectionHeader title='Projects' />
      <div className={`mt-4 ${PROJECT_GRID}`}>
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className='border-foreground-lite/15 animate-pulse rounded-md border-1 p-4 motion-reduce:animate-none'
          >
            <div className='flex flex-col gap-4'>
              {/* Image */}
              <div className='bg-secondary h-50 w-full rounded-md' />

              {/* Title (24px line) and subtitle (20px line) */}
              <div>
                <div className='flex h-6 items-center'>
                  <div className='bg-secondary h-4 w-4/5 rounded' />
                </div>
                <div className='flex h-5 items-center'>
                  <div className='bg-secondary h-3 w-1/2 rounded' />
                </div>
              </div>

              {/* Edit and delete buttons */}
              <div className='flex gap-2'>
                <div className='bg-secondary h-[26px] w-16 rounded' />
                <div className='bg-secondary h-[26px] w-20 rounded' />
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
