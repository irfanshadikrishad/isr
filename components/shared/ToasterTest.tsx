'use client'

import Button from '@/components/shared/Button'
import {
  toaster_failed,
  toaster_info,
  toaster_promise,
  toaster_success,
  toaster_warning,
} from '@/lib/toaster'

const mockRequest = (shouldFail = false): Promise<string> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error('Something went wrong!'))
      } else {
        resolve('Operation completed successfully!')
      }
    }, 2000)
  })

export default function ToasterTest() {
  return (
    <section className='mt-4 flex flex-wrap items-center gap-2'>
      <Button
        title='success'
        type='button'
        onClick={() => toaster_success('success')}
        variant='secondary'
      />

      <Button
        title='failed'
        type='button'
        variant='secondary'
        onClick={() => toaster_failed('failed')}
      />

      <Button
        title='warning'
        type='button'
        variant='secondary'
        onClick={() => toaster_warning('warning')}
      />

      <Button
        title='info'
        type='button'
        variant='secondary'
        onClick={() => toaster_info('info')}
      />

      <Button
        title='promise success'
        type='button'
        variant='secondary'
        onClick={() =>
          toaster_promise(
            mockRequest(),
            'Processing...',
            'Promise resolved!',
            'Promise rejected!'
          )
        }
      />

      <Button
        title='promise failed'
        type='button'
        variant='secondary'
        onClick={() =>
          toaster_promise(
            mockRequest(true),
            'Processing...',
            'Promise resolved!',
            'Promise rejected!'
          )
        }
      />
    </section>
  )
}
