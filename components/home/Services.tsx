import ServiceCard from '@/components/home/ServiceCard'
import Loader from '@/components/shared/Loader'
import SectionHeader from '@/components/shared/SectionHeader'
import { SERVICES, ServiceType } from '@/utils/services'
import { Suspense } from 'react'

const INDEXED_SERVICES = SERVICES.map(
  (service: ServiceType, index: number) => ({
    service,
    index,
  })
)
const LEFT_SERVICES = INDEXED_SERVICES.filter(({ index }) => index % 2 === 0)
const RIGHT_SERVICES = INDEXED_SERVICES.filter(({ index }) => index % 2 !== 0)

export default function Services() {
  return (
    <Suspense fallback={<Loader />}>
      <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
        <SectionHeader
          id='services'
          title='what i can help you build'
          subtitle='I build industry standard web and mobile apps'
        />
        <section className='mt-4 flex flex-col gap-10 md:grid md:grid-cols-2 md:items-start'>
          <div className='contents md:flex md:flex-col md:gap-10'>
            {LEFT_SERVICES.map(({ service, index }) => (
              <div key={service.title} style={{ order: index }}>
                <ServiceCard service={service} />
              </div>
            ))}
          </div>
          <div className='contents md:mt-43 md:flex md:flex-col md:gap-10'>
            {RIGHT_SERVICES.map(({ service, index }) => (
              <div key={service.title} style={{ order: index }}>
                <ServiceCard service={service} />
              </div>
            ))}
          </div>
        </section>
      </section>
    </Suspense>
  )
}
