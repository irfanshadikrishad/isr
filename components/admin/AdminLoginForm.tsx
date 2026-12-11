'use client'

import { loginAction } from '@/actions/auth'
import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { useActionState, useState } from 'react'

const CODE_LENGTH = 6

export default function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, undefined)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')

  const two_factor = Boolean(state?.requiresTwoFactor)
  const code_complete = code.length === CODE_LENGTH
  const credentials_filled = email.trim().length > 0 && password.length > 0

  return (
    <form
      action={(formData) => {
        setPassword('')
        setCode('')
        formAction(formData)
      }}
      className='flex w-full flex-col space-y-2'
    >
      {two_factor ? (
        <>
          <p className='text-foreground-lite text-xs'>
            Enter the {CODE_LENGTH}-digit code from your authenticator app.
          </p>
          <Input
            type='text'
            name='code'
            label='verification-code'
            placeholder='123456'
            inputMode='numeric'
            pattern={`[0-9]{${CODE_LENGTH}}`}
            title={`Enter exactly ${CODE_LENGTH} digits`}
            autoComplete='one-time-code'
            minLength={CODE_LENGTH}
            maxLength={CODE_LENGTH}
            value={code}
            // Digits only, max CODE_LENGTH: covers typing, pasting and autofill
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))
            }
            required
            autoFocus
            containerClassName='w-full'
            disabled={pending}
          />
        </>
      ) : (
        <>
          <Input
            type='email'
            name='email'
            label='email'
            placeholder='user@irfanshadikrishad.dev'
            autoComplete='email'
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            containerClassName='w-full'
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
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            containerClassName='w-full'
            error={state?.errors?.password}
            disabled={pending}
          />
        </>
      )}

      {state?.message ? (
        <p role='alert' className='text-xs text-red-500'>
          {state.message}
        </p>
      ) : null}

      <Button
        type='submit'
        title={two_factor ? 'verify' : 'login'}
        variant='secondary'
        fullWidth
        loading={pending}
        disabled={two_factor ? !code_complete : !credentials_filled}
        className='mt-1'
      />
    </form>
  )
}
