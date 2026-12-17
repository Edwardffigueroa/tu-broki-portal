import { AnimatedProgress } from '@/shared/motion/animated-progress'
import { cn } from '@/shared/lib/utils'

export function ProtocolProgress({
  current,
  total,
  percent,
  compact = false,
}: {
  current: number
  total: number
  percent: number
  compact?: boolean
}) {
  if (total > 0 && total <= 8) {
    return (
      <div
        className={cn('grid gap-1', compact ? 'h-1.5' : 'h-2.5')}
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
        aria-hidden
      >
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={cn('h-full rounded-full', i < current ? 'bg-primary' : 'bg-[#e0e2e8]')}
          />
        ))}
      </div>
    )
  }
  return <AnimatedProgress value={percent} />
}
