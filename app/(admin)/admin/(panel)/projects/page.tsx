import AdminProjectsSection from '@/components/admin/AdminProjectsSection'
import { AdminProjectsSkeleton } from '@/components/admin/AdminProjectsSkeleton'
import { Suspense } from 'react'

export default function AdminProjects() {
  return (
    <Suspense fallback={<AdminProjectsSkeleton />}>
      <AdminProjectsSection />
    </Suspense>
  )
}
