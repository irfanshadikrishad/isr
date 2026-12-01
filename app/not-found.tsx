import Navbar from '@/components/nav/Navbar'
import Image from 'next/image'

export default function NotFound() {
  return (
    <>
      <Navbar />
      <section className='flex min-h-[90vh] min-w-[100vw] flex-col items-center justify-center text-center'>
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
    </>
  )
}
