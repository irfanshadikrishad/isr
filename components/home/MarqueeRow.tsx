import { MarqueeRowProps } from '@/utils/stack'
import { CSSProperties } from 'react'

// Hex without "#". The CDN can't read CSS variables, so this must mirror --primary.
const PRIMARY_HEX = 'b25645'

const iconUrl = (slug: string) =>
  `https://cdn.simpleicons.org/${encodeURIComponent(slug)}/${PRIMARY_HEX}?viewbox=auto`

// Fades both the start and the end of each row.
const FADE_MASK =
  'linear-gradient(to right, transparent, black 15%, black 85%, transparent)'

const maskStyle: CSSProperties = {
  maskImage: FADE_MASK,
  WebkitMaskImage: FADE_MASK,
}

// Seconds per badge, so speed stays consistent regardless of row length.
const SECONDS_PER_ITEM = 5

export function MarqueeRow({ items, reverse = false }: MarqueeRowProps) {
  if (items.length === 0) return null

  const trackStyle: CSSProperties = {
    animationDuration: `${items.length * SECONDS_PER_ITEM}s`,
    animationDirection: reverse ? 'reverse' : 'normal',
  }

  return (
    <div className='group flex overflow-hidden select-none' style={maskStyle}>
      {/* Two identical tracks create a seamless infinite loop */}
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          // The duplicate is decorative; hide it from assistive tech
          aria-hidden={copy === 1 ? true : undefined}
          style={trackStyle}
          className={[
            'animate-marquee flex min-w-full shrink-0 items-center justify-around gap-3 pr-3',
            'group-hover:[animation-play-state:paused]',
            'motion-reduce:animate-none',
            copy === 1 ? 'motion-reduce:hidden' : '',
          ].join(' ')}
        >
          {items.map((tech) => (
            <li
              key={tech.slug}
              className='text-primary bg-secondary inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap text-neutral-300'
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={iconUrl(tech.slug)}
                alt=''
                width={16}
                height={16}
                decoding='async'
                referrerPolicy='no-referrer'
                draggable={false}
                className='size-4 shrink-0'
              />
              {tech.name}
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}
