import Loader from '@/components/shared/Loader'
import { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'Blogs | Panel',
  robots: { index: false, follow: false },
}

export default function AdminBlogsLayout({ children }: LayoutProps<'/'>) {
  return <Suspense fallback={<Loader />}>{children}</Suspense>
}
