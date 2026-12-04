import { MarqueeRow } from '@/components/home/MarqueeRow'
import SectionHeader from '@/components/shared/SectionHeader'
import { STACK_ROW_ONE, STACT_ROW_TWO } from '@/utils/stack'

export default function TechStack() {
  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionHeader
        id='tech-stack'
        title='Tools I rely on'
        subtitle='Technologies I use to build and run reliable software.'
      />
      <div className='mt-8 flex flex-col gap-3'>
        <MarqueeRow items={STACK_ROW_ONE} />
        <MarqueeRow items={STACT_ROW_TWO} reverse />
      </div>
    </section>
  )
}
