import { useId, type ComponentProps } from 'react'

type Props = Omit<ComponentProps<'input'>, 'size'> & {
  label?: string
  hint?: string
  error?: string
  containerClassName?: string
}

export default function Input({
  label,
  hint,
  error,
  containerClassName,
  className,
  'id': idProp,
  type = 'text',
  required,
  disabled,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: Props) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const hintId = `${id}-hint`
  const errorId = `${id}-error`

  const describedBy =
    [ariaDescribedBy, hint ? hintId : '', error ? errorId : '']
      .filter(Boolean)
      .join(' ') || undefined

  const inputClasses = [
    'w-full rounded-md border bg-secondary px-3 py-1.5 text-sm text-primary',
    'placeholder:text-foreground-lite/50 transition-colors outline-none',
    'disabled:cursor-not-allowed disabled:opacity-60',
    'autofill:shadow-[inset_0_0_0_1000px_var(--color-secondary)]',
    'autofill:[-webkit-text-fill-color:var(--color-primary)]',
    'autofill:[caret-color:var(--color-primary)]',
    'autofill:[transition:background-color_5000s_ease-in-out_0s]',
    error ? 'border-primary' : 'border-foreground-lite/10',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={['flex flex-col gap-1', containerClassName ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {label ? (
        <label htmlFor={id} className='text-foreground-lite text-sm'>
          {label}
          {required ? (
            <span aria-hidden='true' className='text-primary ml-0.5'>
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <input
        {...rest}
        ref={ref}
        id={id}
        type={type}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={inputClasses}
      />

      {hint ? (
        <p id={hintId} className='text-xs text-gray-500'>
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role='alert' className='text-xs text-red-500'>
          {error}
        </p>
      ) : null}
    </div>
  )
}
