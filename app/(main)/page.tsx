import Contact from '@/components/home/Contact'
import Hero from '@/components/home/Hero'
import Process from '@/components/home/Process'
import RecentProjects from '@/components/home/RecentProjects'
import Services from '@/components/home/Services'
import TechStack from '@/components/home/TechStack'
import Testimonials from '@/components/home/Testimonials'
import WhoAmI from '@/components/home/WhoAmI'
import Loader from '@/components/shared/Loader'
import { Suspense } from 'react'

export default function Home() {
  return (
    <Suspense fallback={<Loader />}>
      <Hero />
      <RecentProjects />
      <Services />
      <Process />
      <TechStack />
      <WhoAmI />
      <Testimonials />
      <Contact />
    </Suspense>
  )
}
