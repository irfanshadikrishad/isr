import { useId, type ComponentProps } from 'react'

type Props = ComponentProps<'textarea'> & {
  label?: string
  hint?: string
  error?: string
  containerClassName?: string
}

export default function Textarea({
  label,
  hint,
  error,
  containerClassName,
  className,
  'id': idProp,
  rows = 4,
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

  const textareaClasses = [
    'w-full resize-y rounded-md border bg-secondary px-3 py-1.5 text-sm text-primary',
    'placeholder:text-foreground-lite/50 transition-colors outline-none',
    'disabled:cursor-not-allowed disabled:resize-none disabled:opacity-60',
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

      <textarea
        {...rest}
        ref={ref}
        id={id}
        rows={rows}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={textareaClasses}
      />

      {hint ? (
        <p id={hintId} className='text-xs text-gray-500'>
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role='alert' className='text-primary text-xs'>
          {error}
        </p>
      ) : null}
    </div>
  )
}
