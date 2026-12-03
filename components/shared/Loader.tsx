import Image from 'next/image'

export default function Loader({
  fullScreen = false,
}: {
  fullScreen?: boolean
}) {
  return (
    <section
      className={`flex w-full items-center justify-center ${
        fullScreen ? 'min-h-screen' : 'min-h-40'
      }`}
    >
      <Image
        src='/isr.svg'
        width={25}
        height={25}
        alt='isr logo'
        className='animate-spin'
      />
    </section>
  )
}
