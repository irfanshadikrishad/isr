import LinkButton from '@/components/shared/LinkButton'
import SectionHeader from '@/components/shared/SectionHeader'
import { ArrowUpRight } from 'lucide-react'

export default function WhoAmI() {
  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionHeader
        id='whoami'
        title='who am i'
        subtitle='A Software Engineer'
      />
      <section className='my-4 space-y-2 text-base normal-case'>
        <p>
          I&apos;ve been building software since 2018, across startups and
          established companies. My focus is mobile apps and web products, and I
          take work from architecture through deployment and monitoring.
        </p>
        <p>
          Since early 2024 I&apos;ve worked as a freelancer, partnering directly
          with founders and agencies. I&apos;m open to select projects and to
          the right full-time role, so if you&apos;re building something worth
          shipping, I&apos;d like to hear about it.
        </p>
        <p>
          I keep communication clear, scope honest, and code maintainable, so
          everyone on a project always knows where it stands.
        </p>
      </section>
      <LinkButton
        link='/contact'
        title='lets build something together'
        icon={ArrowUpRight}
        iconPosition='right'
        internal
        v2
      />
    </section>
  )
}
