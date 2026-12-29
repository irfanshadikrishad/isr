import Logo from '@/components/shared/Logo'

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
      <Logo className='bg-primary size-[25px] animate-spin' />
    </section>
  )
}
