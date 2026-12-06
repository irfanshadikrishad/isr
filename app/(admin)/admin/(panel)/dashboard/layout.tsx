import Loader from '@/components/shared/Loader'
import { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'Dashboard | Irfan Shadik Rishad',
  robots: { index: false, follow: false },
}

export default function AdminDashboardLayout({ children }: LayoutProps<'/'>) {
  return <Suspense fallback={<Loader />}>{children}</Suspense>
}
