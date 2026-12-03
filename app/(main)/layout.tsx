import Footer from '@/components/nav/Footer'
import Navbar from '@/components/nav/Navbar'

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  )
}
