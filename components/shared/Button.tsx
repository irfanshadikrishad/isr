import { type LucideIcon } from 'lucide-react'
import { type ComponentProps, type ReactNode } from 'react'

type Variant = 'primary' | 'secondary'

type Props = Omit<ComponentProps<'button'>, 'children' | 'title'> & {
  title?: string
  children?: ReactNode
  variant?: Variant
  icon?: LucideIcon
  iconPosition?: 'left' | 'right'
  loading?: boolean
  fullWidth?: boolean
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: 'gradient-btn text-background',
  secondary: 'bg-secondary text-primary',
}

export default function Button({
  title,
  children,
  variant = 'primary',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  fullWidth = false,
  type = 'button',
  disabled,
  className,
  ref,
  ...rest
}: Props) {
  const isDisabled = Boolean(disabled) || loading
  const label = children ?? title

  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm lowercase cursor-pointer',
    'transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    'disabled:cursor-not-allowed disabled:opacity-60',
    iconPosition === 'right' ? 'flex-row-reverse' : '',
    fullWidth ? 'w-full' : '',
    VARIANT_CLASSES[variant],
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={classes}
    >
      {loading ? (
        <span
          aria-hidden='true'
          className='h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent'
        />
      ) : Icon ? (
        <Icon
          size={14}
          aria-hidden='true'
          className='shrink-0 translate-y-[0.5px]'
        />
      ) : null}
      {label}
    </button>
  )
}
