import { BrickWallShield } from 'lucide-react'

export default function Settings2Factor() {
  return (
    <section className='bg-background border-foreground-lite/10 rounded-md border-1 p-4'>
      <h2 className='text-primary flex items-center gap-2'>
        <BrickWallShield size={20} className='text-primary' /> 2-Factor
        Authentication
      </h2>
      <hr className='text-foreground-lite/10 mt-4' />
      <div className='mt-4 space-y-2'></div>
    </section>
  )
}
