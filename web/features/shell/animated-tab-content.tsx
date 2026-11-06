import type { ReactNode } from 'react'

type AnimatedTabContentProps = {
  activeKey: string
  tabKey: string
  children: ReactNode
  className?: string
}

/**
 * Instant section swap — no AnimatePresence.
 * Soft enter/exit on section chips felt like a full-panel flash.
 */
export function AnimatedTabContent({
  activeKey,
  tabKey,
  children,
  className,
}: AnimatedTabContentProps) {
  if (activeKey !== tabKey) return null
  return <div className={className}>{children}</div>
}
