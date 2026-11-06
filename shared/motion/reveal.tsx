'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from '@/shared/motion/react'
import { DURATION, EASE_OUT, STAGGER, enterBelow } from '@/shared/motion/tokens'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  variant?: 'below' | 'scale' | 'fade'
}

/** Soft single-block enter — opacity + tiny Y. Prefer for one-shot mounts. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const reduce = useReducedMotion()

  if (reduce) {
    return className ? <div className={className}>{children}</div> : <>{children}</>
  }

  return (
    <motion.div
      className={className}
      initial={enterBelow.hidden}
      animate={enterBelow.show}
      transition={{
        duration: DURATION.ui,
        delay: Math.min(delay, 0.12),
        ease: EASE_OUT,
      }}
    >
      {children}
    </motion.div>
  )
}

type StaggerGroupProps = {
  children: ReactNode
  className?: string
  delayChildren?: number
  stagger?: number
}

/** Cascaded enter for siblings — keep stagger ≤ 0.05 and distances tiny. */
export function StaggerGroup({
  children,
  className,
  delayChildren = 0.02,
  stagger = STAGGER.children,
}: StaggerGroupProps) {
  const reduce = useReducedMotion()

  if (reduce) {
    return className ? <div className={className}>{children}</div> : <>{children}</>
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: Math.min(stagger, 0.05),
            delayChildren: Math.min(delayChildren, 0.06),
          },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerChild({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const reduce = useReducedMotion()

  if (reduce) {
    return className ? <div className={className}>{children}</div> : <>{children}</>
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: enterBelow.hidden,
        show: {
          ...enterBelow.show,
          transition: { duration: 0.18, ease: EASE_OUT },
        },
      }}
    >
      {children}
    </motion.div>
  )
}
