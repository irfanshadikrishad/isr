import Footer from '@/components/nav/Footer'
import Navbar from '@/components/nav/Navbar'
import Image from 'next/image'

export default function NotFound() {
  return (
    <div className='flex min-h-dvh flex-col'>
      <Navbar />
      <section className='flex flex-1 flex-col items-center justify-center text-center'>
        <Image
          src='/isr.svg'
          alt='isr logo'
          width={50}
          height={10}
          loading='eager'
          draggable='false'
        />
        <h1 className='mt-3'>not found</h1>
      </section>
      <Footer />
    </div>
  )
}
