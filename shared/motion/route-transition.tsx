'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from '@/shared/motion/react'
import { DURATION, EASE_OUT } from '@/shared/motion/tokens'

/** Soft route fade — almost only opacity */
export function RouteTransition({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const pathname = usePathname()
  const reduce = useReducedMotion()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        className={className}
        initial={
          reduce
            ? { opacity: 1 }
            : { opacity: 0, transform: 'translateY(4px)' }
        }
        animate={{ opacity: 1, transform: 'translateY(0px)' }}
        exit={reduce ? { opacity: 0 } : { opacity: 0 }}
        transition={{
          duration: reduce ? DURATION.press : DURATION.page,
          ease: EASE_OUT,
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
