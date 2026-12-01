import { CircleSlash } from 'lucide-react'

export default function NotFound() {
  return (
    <section className='flex min-h-[100vh] min-w-[100vw] flex-col items-center justify-center text-center'>
      <CircleSlash size={30} />
      <h1 className='mt-3'>not found</h1>
    </section>
  )
}
