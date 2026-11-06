import type { ReactNode } from 'react'

/**
 * Passthrough wrapper. Full-page enter fades remounted chrome on every
 * navigation — hub tabs and section chips must stay stable.
 * Keep this for call-site compatibility; do not reintroduce route motion here.
 */
export function FadeIn({
  children,
  className,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  if (className) {
    return <div className={className}>{children}</div>
  }
  return <>{children}</>
}
