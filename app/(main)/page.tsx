import Hero from '@/components/home/Hero'
import RecentProjects from '@/components/home/RecentProjects'
import { Suspense } from 'react'

export default function Home() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Hero />
      <RecentProjects />
    </Suspense>
  )
}
