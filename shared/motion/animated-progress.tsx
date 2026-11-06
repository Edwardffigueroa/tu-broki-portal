'use client'

import { motion, useReducedMotion } from '@/shared/motion/react'
import { DURATION, EASE_OUT } from '@/shared/motion/tokens'
import { cn } from '@/shared/lib/utils'

export function AnimatedProgress({
  value,
  className,
  barClassName,
}: {
  value: number
  className?: string
  barClassName?: string
}) {
  const reduce = useReducedMotion()
  const clamped = Math.max(0, Math.min(100, value))

  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}>
      <motion.div
        className={cn(
          'h-full rounded-full bg-gradient-to-r from-primary-container to-secondary-container',
          barClassName
        )}
        initial={{ width: reduce ? `${clamped}%` : '0%' }}
        animate={{ width: `${clamped}%` }}
        transition={{
          duration: reduce ? 0 : DURATION.spring,
          ease: EASE_OUT,
          delay: reduce ? 0 : 0.06,
        }}
      />
    </div>
  )
}
