import TestimonialsFeed from '@/components/home/TestimonialsFeed'
import SectionHeader from '@/components/shared/SectionHeader'
import 'swiper/css'
import 'swiper/css/navigation'

export default function Testimonials() {
  return (
    <section className='relative mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionHeader
        id='testimonials'
        title='What clients say'
        subtitle="Feedback from people I've built with"
      />
      <TestimonialsFeed />
    </section>
  )
}
