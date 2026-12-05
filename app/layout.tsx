import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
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
  return (
    <html
      lang='en'
      className={`${poppins.variable} h-full lowercase antialiased`}
    >
      <body className='flex min-h-full flex-col'>
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  )
}
