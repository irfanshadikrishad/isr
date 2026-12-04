import SectionHeader from '@/components/shared/SectionHeader'
import { PROCESS_STEPS, ProcessStepTypes } from '@/utils/process'

export default function Process() {
  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionHeader
        id='process'
        title='How I Work'
        subtitle='Transparent, Efficient, and Effective — A clear, collaborative process'
      />
      <div className='relative mx-auto mt-5 max-w-3xl'>
        <div className='space-y-6'>
          {PROCESS_STEPS.map((step: ProcessStepTypes, index: number) => (
            <div key={step.number} className='relative flex items-start gap-5'>
              {/* Number Circle */}
              <div className='bg-primary text-background ring-secondary-2 relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ring-4'>
                {step.number}
              </div>

              {/* Vertical line — only if NOT last */}
              {index !== PROCESS_STEPS.length - 1 && (
                <div className='bg-primary/40 absolute top-10 left-5 h-full w-0.75'></div>
              )}

              <div>
                <h1 className='text-primary'>{step.title}</h1>
                <h3 className='text-foreground mt-1 text-sm'>
                  {step.description}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
