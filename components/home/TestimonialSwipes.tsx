//components/home/TestimonialSwipes.tsx
'use client'

import TestimonialCard from '@/components/home/TestimonialCard'
import { ReviewTypes } from '@/models/Review'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import 'swiper/css'
import 'swiper/css/navigation'
import { Navigation } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'

export default function TestimonialSwipes({
  reviews,
}: {
  reviews: ReviewTypes[]
}) {
  return (
    <section className='mt-4'>
      <div className='absolute top-55 -right-0 z-10 mb-3 ml-4 flex flex-col justify-end gap-1 md:-right-5'>
        <button
          className='testimonials-prev-btn bg-secondary hover:text-primary text-primary flex h-10 w-10 cursor-pointer items-center justify-center rounded-full shadow-lg transition-all duration-200 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40'
          aria-label='Previous testimonial'
        >
          <ChevronLeft size={18} />
        </button>
        <button
          className='testimonials-next-btn bg-secondary hover:text-primary text-primary flex h-10 w-10 cursor-pointer items-center justify-center rounded-full shadow-lg transition-all duration-200 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40'
          aria-label='Next testimonial'
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <Swiper
        modules={[Navigation]}
        spaceBetween={20}
        slidesPerView={1}
        navigation={{
          prevEl: '.testimonials-prev-btn',
          nextEl: '.testimonials-next-btn',
        }}
        breakpoints={{
          640: {
            slidesPerView: 1,
            spaceBetween: 20,
          },
          768: {
            slidesPerView: 2,
            spaceBetween: 20,
          },
          1024: {
            slidesPerView: 2,
            spaceBetween: 20,
          },
        }}
        className='testimonials-swiper'
      >
        {reviews.map((revw: ReviewTypes) => (
          <SwiperSlide key={revw._id}>
            <TestimonialCard testimonials={revw} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  )
}
