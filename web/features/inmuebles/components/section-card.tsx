import { Typography } from '@/shared/components/ui/typography'
import { cn } from '@/shared/lib/utils'

export function SectionCard({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-border/80 bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6',
        className
      )}
    >
      <Typography variant="subtitle">{title}</Typography>
      {description ? (
        <Typography variant="muted" className="mt-1 mb-5">
          {description}
        </Typography>
      ) : (
        <div className="mb-5" />
      )}
      {children}
    </section>
  )
}
