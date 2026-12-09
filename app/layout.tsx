import Loader from '@/components/shared/Loader'
import { AuthProvider } from '@/context/AuthContext'
import { getCurrentUser } from '@/lib/dal'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import { Suspense } from 'react'
import { Toaster } from 'sonner'
import './globals.css'

const poppins = Poppins({
  variable: '--poppins',
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Irfan Shadik Rishad | Software Engineer',
  description:
    'A software engineer building scalable web and mobile apps, from full-stack development to deployment and CI/CD automation.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const userPromise = getCurrentUser().catch(() => null)

  return (
    <html
      lang='en'
      className={`${poppins.variable} h-full lowercase antialiased`}
    >
      <body className='flex min-h-full flex-col'>
        <AuthProvider userPromise={userPromise}>
          <Suspense fallback={<Loader />}>{children}</Suspense>
          <SpeedInsights />
          <Analytics />
        </AuthProvider>
        <Toaster
          position='bottom-right'
          duration={5000}
          expand
          richColors
          toastOptions={{
            style: { background: '#101010', border: '1px solid #80797910' },
          }}
        />
      </body>
    </html>
  )
}
