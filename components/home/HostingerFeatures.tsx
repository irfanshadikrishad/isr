import SectionHeader from '@/components/shared/SectionHeader'
import { HOSTINGER_FEATURES } from '@/utils/hostinger'

export default function HostingerFeatures() {
  return (
    <section className='py-15'>
      <SectionHeader
        id='hostinger-recommend'
        title='why i recommend hostinger'
      />
      <div className='mt-4 grid gap-4 sm:grid-cols-2'>
        {HOSTINGER_FEATURES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className='border-secondary bg-secondary rounded-md border p-4 transition-colors'
          >
            <div className='bg-primary/10 text-primary mb-3 flex h-10 w-10 items-center justify-center rounded-md'>
              <Icon size={20} />
            </div>
            <h3 className='text-primary mb-1'>{title}</h3>
            <p className='text-foreground-lite text-sm'>{description}</p>
          </div>
        ))}
      </div>
      <p className='text-foreground-lite mx-auto mt-6 max-w-xl text-center text-xs'>
        As with any hosting provider, pricing, included features, and renewal
        rates vary by plan and region — always confirm the exact terms on the
        checkout page before you buy.
      </p>
    </section>
  )
}
