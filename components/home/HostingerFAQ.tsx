import SectionHeader from '@/components/shared/SectionHeader'
import { HOSTINGER_FAQS } from '@/utils/hostinger'
import { ChevronDown } from 'lucide-react'

export default function HostingerFAQ() {
  return (
    <section className='mb-15'>
      <SectionHeader id='hostinger-faq' title='frequently asked questions' />
      <div className='mt-4 flex flex-col gap-3'>
        {HOSTINGER_FAQS.map((faq) => (
          <details
            key={faq.question}
            className='group border-secondary bg-secondary/60 rounded-md border px-5 py-4 open:shadow-sm'
          >
            <summary className='text-primary flex cursor-pointer list-none items-center justify-between gap-4 font-medium'>
              {faq.question}
              <ChevronDown
                size={14}
                className='text-primary shrink-0 transition-transform duration-200 group-open:rotate-180'
              />
            </summary>
            <p className='text-foreground-lite mt-3 text-sm leading-relaxed'>
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
