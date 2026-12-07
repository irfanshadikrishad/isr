'use client'

import { update_profile_action, type ProfileFormState } from '@/actions/profile'
import Button from '@/components/shared/Button'
import Input from '@/components/shared/Input'
import { useActionState } from 'react'

const INITIAL_STATE: ProfileFormState = { status: 'idle' }

export default function ProfileForm({
  name,
  email,
}: {
  name: string
  email: string
}) {
  const [state, form_action, pending] = useActionState(
    update_profile_action,
    INITIAL_STATE
  )

  // After an action React resets uncontrolled fields to their defaultValue,
  // so feed back what the server received instead of the original props.
  const values = state.values ?? { name, email }

  return (
    <form action={form_action} className='mt-4 space-y-2'>
      <Input
        label='name'
        name='name'
        type='text'
        defaultValue={values.name}
        autoComplete='off'
        maxLength={80}
        required
      />
      {state.errors?.name && (
        <p role='alert' className='text-sm text-red-600'>
          {state.errors.name}
        </p>
      )}

      <Input
        label='email'
        name='email'
        type='email'
        defaultValue={values.email}
        autoComplete='off'
        maxLength={254}
        required
      />
      {state.errors?.email && (
        <p role='alert' className='text-sm text-red-600'>
          {state.errors.email}
        </p>
      )}

      <Button
        type='submit'
        title={pending ? 'Updating…' : 'Update Profile'}
        variant='secondary'
        disabled={pending}
      />

      <p
        aria-live='polite'
        className={`text-sm ${state.status === 'error' ? 'text-red-600' : 'text-foreground-lite'}`}
      >
        {state.message}
      </p>
    </form>
  )
}
