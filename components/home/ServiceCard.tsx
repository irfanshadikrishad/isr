import { ServiceType } from '@/utils/services'
import { ArrowUpRight, Check, DollarSign } from 'lucide-react'
import Link from 'next/link'

export default function ServiceCard({ service }: { service: ServiceType }) {
  return (
    <div className='bg-secondary rounded-md p-4'>
      <h2 className='text-primary flex items-center gap-2 text-base font-semibold'>
        <DollarSign size={15} strokeWidth={3} />
        {service.title}
      </h2>
      <p className='text-foreground-lite text-sm'>{service.subtitle}</p>
      <p className='text-primary mt-2 text-sm font-semibold'>{service.price}</p>
      <div className='mt-2'>
        {service.offers.map((offer, idx) => {
          return (
            <p
              key={idx}
              className='text-foreground flex items-start gap-3 text-sm'
            >
              <Check size={20} className='text-primary shrink-0' /> {offer}
            </p>
          )
        })}
      </div>
      <Link
        href='/contact'
        className='bg-background text-primary mt-4 flex w-full items-center justify-center gap-1.5 rounded-md py-2 text-center text-sm'
      >
        Discuss about project <ArrowUpRight size={15} />
      </Link>
    </div>
  )
}
