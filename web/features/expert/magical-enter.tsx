'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from '@/shared/motion/react'
import { EASE_OUT } from '@/shared/motion/tokens'

const MAGIC_HIDDEN = {
  opacity: 0,
  transform: 'translateY(14px) scale(0.96)',
  filter: 'blur(8px)',
}

const MAGIC_SHOW = {
  opacity: 1,
  transform: 'translateY(0px) scale(1)',
  filter: 'blur(0px)',
}

/** Soft cascade for Expert — blur + lift + fade, quick and sparkly. */
export function MagicalEnterGroup({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const reduce = useReducedMotion()
  if (reduce) {
    return <div className={className}>{children}</div>
  }
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: 0.07, delayChildren: 0.06 },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

export function MagicalEnterItem({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const reduce = useReducedMotion()
  if (reduce) {
    return <div className={className}>{children}</div>
  }
  return (
    <motion.div
      className={className}
      variants={{
        hidden: MAGIC_HIDDEN,
        show: {
          ...MAGIC_SHOW,
          transition: { duration: 0.42, ease: EASE_OUT },
        },
      }}
    >
      {children}
    </motion.div>
  )
}
