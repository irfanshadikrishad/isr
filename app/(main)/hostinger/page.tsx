import HostingerCoupon from '@/components/home/HostingerCoupon'
import HostingerFAQ from '@/components/home/HostingerFAQ'
import HostingerFeatures from '@/components/home/HostingerFeatures'
import SectionHeader from '@/components/shared/SectionHeader'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Hostinger Coupon Code: SHADIK | Get 20% off',
}

export default function Hostinger() {
  return (
    <section className='relative mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionHeader
        id='hostinger'
        title='Hostinger Coupon Code: SHADIK'
        subtitle='Get 20% off Hostinger web hosting, cloud hosting, and website builder plans with the code below.'
      />
      <HostingerCoupon />
      <HostingerFeatures />
      <HostingerFAQ />
    </section>
  )
}
