'use client'

import { loginAction } from '@/actions/auth'
import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { useActionState } from 'react'

export default function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, undefined)

  return (
    <form action={formAction} className='flex w-full flex-col space-y-2'>
      <Input
        type='email'
        name='email'
        label='email'
        placeholder='user@irfanshadikrishad.dev'
        autoComplete='email'
        maxLength={254}
        required
        containerClassName='w-full'
        defaultValue={state?.values?.email}
        error={state?.errors?.email}
        disabled={pending}
      />
      <Input
        type='password'
        name='password'
        label='password'
        placeholder='********'
        autoComplete='current-password'
        maxLength={128}
        required
        containerClassName='w-full'
        error={state?.errors?.password}
        disabled={pending}
      />

      {state?.message ? (
        <p role='alert' className='text-xs text-red-500'>
          {state.message}
        </p>
      ) : null}

      <Button
        type='submit'
        title='login'
        variant='secondary'
        fullWidth
        loading={pending}
        className='mt-1'
      />
    </form>
  )
}
