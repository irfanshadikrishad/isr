import { MobileNav } from '@/components/admin/MobileNav'
import { Sidebar } from '@/components/admin/Sidebar'
import { Topbar } from '@/components/admin/Topbar'
import Loader from '@/components/shared/Loader'
import pkg from '@/package.json'
import { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'Login | Irfan Shadik Rishad',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <Suspense fallback={<Loader />}>
      <div className='bg-background text-foreground flex min-h-screen'>
        <Sidebar version={pkg.version} />
        <div className='flex min-w-0 flex-1 flex-col'>
          <Topbar />
          <MobileNav />
          <main className='flex-1 p-4 md:p-6'>{children}</main>
        </div>
      </div>
    </Suspense>
  )
}
