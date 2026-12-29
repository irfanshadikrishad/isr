export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden='true'
      className={`inline-block mask-[url(/isr.svg)] mask-contain mask-center mask-no-repeat ${className}`}
    />
  )
}
