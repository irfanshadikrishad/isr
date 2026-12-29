import Logo from '@/components/shared/Logo'
import { ReviewTypes } from '@/models/Review'
import { add_utm_source } from '@/utils/links'
import { QuoteIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export default function TestimonialCard({
  testimonials,
}: {
  testimonials: ReviewTypes
}) {
  const {
    projectTitle,
    projectUrl,
    reviewerName,
    reviewerCompany,
    reviewerAvatarUrl,
    testimonial,
  } = testimonials

  return (
    <div className='bg-secondary text-foreground flex h-full flex-col rounded-md p-4'>
      <div className='flex items-center justify-between gap-5'>
        <Image
          src={reviewerAvatarUrl}
          alt={`${reviewerName}'s avatar`}
          onError={(e) => {
            e.currentTarget.src = 'https://i.ibb.co.com/qLQDHHNT/avatar.jpg'
          }}
          width={35}
          height={35}
          draggable='false'
          className='rounded-md'
        />
        <Link
          href={add_utm_source(projectUrl)}
          target='_blank'
          className='border-foreground-lite/10 flex items-center justify-center gap-2 rounded-md border p-1.5'
        >
          <Logo className='bg-primary size-[20px]' />
          <h2 className='text-primary text-sm'>{projectTitle}</h2>
        </Link>
      </div>

      <div className='mt-6 mb-6 flex grow flex-col'>
        <QuoteIcon
          size={20}
          fill='currentColor'
          strokeWidth={0}
          className='text-primary shrink-0'
          aria-hidden='true'
        />
        <p className='mt-2 line-clamp-6 text-sm'>{testimonial}</p>
      </div>

      <div className='border-primary mt-auto border-l-2 pl-3 text-sm'>
        <h1 className='font-medium capitalize'>{reviewerName}</h1>
        <h2 className='text-foreground-lite text-xs'>{reviewerCompany}</h2>
      </div>
    </div>
  )
}
