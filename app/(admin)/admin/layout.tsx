import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard | Irfan Shadik Rishad',
  robots: { index: false, follow: false },
}

export default function AdminDashboardLayout({ children }: LayoutProps<'/'>) {
  return <>{children}</>
}
