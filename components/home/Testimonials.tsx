import { get_reviews } from '@/actions/reviews'
import TestimonialSwipes from '@/components/home/TestimonialSwipes'
import Loader from '@/components/shared/Loader'
import SectionHeader from '@/components/shared/SectionHeader'
import { Suspense } from 'react'
import 'swiper/css'
import 'swiper/css/navigation'

export default async function Testimonials() {
  const reviews = await get_reviews()

  return (
    <Suspense fallback={<Loader />}>
      <section className='relative mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
        <SectionHeader
          id='testimonials'
          title='What clients say'
          subtitle="Feedback from people I've built with"
        />
        <TestimonialSwipes reviews={reviews} />
      </section>
    </Suspense>
  )
}
