'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from '@/shared/motion/react'
import { DURATION, EASE_OUT } from '@/shared/motion/tokens'
import { cn } from '@/shared/lib/utils'

type PressableProps = {
  children: ReactNode
  className?: string
  as?: 'div' | 'button'
  type?: 'button' | 'submit'
  onClick?: () => void
  disabled?: boolean
}

/** Near-imperceptible press — no hover scale */
export function Pressable({
  children,
  className,
  as = 'div',
  type = 'button',
  onClick,
  disabled,
}: PressableProps) {
  const reduce = useReducedMotion()
  const Comp = as === 'button' ? motion.button : motion.div

  return (
    <Comp
      type={as === 'button' ? type : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(className)}
      whileTap={reduce || disabled ? undefined : { transform: 'scale(0.985)' }}
      transition={{ duration: DURATION.press, ease: EASE_OUT }}
    >
      {children}
    </Comp>
  )
}
