import Image from 'next/image'

export default function ComingSoon() {
  return (
    <section className='flex w-full flex-1 flex-col items-center justify-center gap-4 text-center'>
      <Image
        src='/isr.svg'
        alt='isr logo'
        width={50}
        height={10}
        loading='eager'
        draggable='false'
      />
      <h2>coming soon</h2>
    </section>
  )
}
