'use client'

import { cn } from '@/shared/lib/utils'

/** Animated sparkle / star for TuBroki Expert (nav + hero). */
export function AiStar({
  className,
  size = 20,
}: {
  className?: string
  size?: number
}) {
  return (
    <span
      className={cn('expert-star relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <span className="expert-star-glow absolute inset-0 rounded-full" />
      <span
        className="material-symbols-outlined relative z-10 leading-none text-inherit"
        style={{
          fontSize: size,
          fontVariationSettings: "'FILL' 1, 'wght' 500",
        }}
      >
        auto_awesome
      </span>
    </span>
  )
}
