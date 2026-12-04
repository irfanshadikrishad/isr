import Hero from '@/components/home/Hero'
import Process from '@/components/home/Process'
import RecentProjects from '@/components/home/RecentProjects'
import Services from '@/components/home/Services'
import Loader from '@/components/shared/Loader'
import { Suspense } from 'react'

export default function Home() {
  return (
    <Suspense fallback={<Loader />}>
      <Hero />
      <RecentProjects />
      <Services />
      <Process />
    </Suspense>
  )
}
