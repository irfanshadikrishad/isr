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
              {/* Number Diamond */}
              <div className='relative z-10 flex h-10 w-10 shrink-0 items-center justify-center'>
                {/* Only the shape is rotated, so the number stays upright */}
                <span
                  aria-hidden='true'
                  className='bg-primary ring-primary-dark absolute size-7 rotate-45 rounded-xs ring-4'
                />
                <span className='text-background relative font-bold'>
                  {step.number}
                </span>
              </div>

              {/* Vertical line — only if NOT last */}
              {index !== PROCESS_STEPS.length - 1 && (
                <div
                  aria-hidden='true'
                  className='bg-primary/40 absolute top-10 -bottom-6 left-5 w-0.75 -translate-x-1/2'
                />
              )}

              <div>
                <h2 className='text-primary'>{step.title}</h2>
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
