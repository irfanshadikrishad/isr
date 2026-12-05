import LinkButton from '@/components/shared/LinkButton'
import SectionHeader from '@/components/shared/SectionHeader'
import { AtSign, Webcam } from 'lucide-react'

export default function Contact() {
  return (
    <section className='relative mx-auto w-full max-w-3xl px-4 pt-15 pb-30 md:px-0'>
      <SectionHeader
        id='contact'
        title='Have a project in mind?'
        subtitle="Let's build something that lasts"
      />
      <section className='mt-4 space-y-1'>
        <h1 className='text-base'>Ready to turn you idea into reality?</h1>
        <p className='text-foreground-lite max-w-xl text-sm'>
          Launch your dream app with expert guidance and transparent
          development. Get a personalized roadmap in just one call.
        </p>
      </section>
      <section className='mt-4 flex items-center gap-3'>
        <LinkButton
          link='https://cal.com/irfanshadikrishad/15min'
          title='book-a-meeting'
          iconPosition='right'
          icon={Webcam}
          v2
        />
        <LinkButton
          link='mailto:hello@irfanshadikrishad.dev'
          title='send-mail'
          iconPosition='right'
          icon={AtSign}
          internal
          v2
        />
      </section>
    </section>
  )
}
