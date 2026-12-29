// Two uneven pen strokes that stretch to whatever width they are given
export default function PenStroke({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden='true'
      focusable='false'
      viewBox='0 0 200 14'
      preserveAspectRatio='none'
      fill='none'
      strokeLinecap='round'
      className={`stroke-primary pointer-events-none ${className}`}
    >
      <path
        d='M3 8C38 4 79 3 116 5c29 1 55 1 81-3'
        strokeWidth='3'
        vectorEffect='non-scaling-stroke'
      />
      <path
        d='M41 12c31-3 68-3 104-2'
        strokeWidth='1.5'
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  )
}
