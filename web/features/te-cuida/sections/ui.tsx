import type { ReactNode } from 'react'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { TONE_CLASS, type Chip } from '../present'

/** Section shell shared by every block of the Te Cuida detail. */
export function SectionCard({
  id,
  icon,
  title,
  aside,
  children,
}: {
  id: string
  icon: string
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  const headingId = `${id}-titulo`
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-24 rounded-3xl border border-indigo-50 bg-white p-5 shadow-[0_10px_25px_-10px_rgba(0,0,0,0.06)]"
    >
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Icon name={icon} className="shrink-0 text-primary" size={20} />
          <h2 id={headingId} className="truncate text-[17px] font-bold text-on-surface">
            {title}
          </h2>
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** Status chip: text + icon + color (never color alone). */
export function StatusChip({ chip, label, className }: { chip: Chip; label: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold',
        TONE_CLASS[chip.tone],
        className,
      )}
    >
      <Icon name={chip.icon} size={13} />
      {label}
    </span>
  )
}

export function EmptyState({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-dashed border-indigo-100 bg-[#f1f3f9]/60 p-4 text-[13px] text-on-surface-variant">
      <Icon name={icon} className="mt-0.5 shrink-0 text-primary" size={18} />
      <p>{children}</p>
    </div>
  )
}

/** Opens the signed landing payment page in a new tab. */
export function PayButton({ href, label = 'Pagar cuota', className }: { href: string; label?: string; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[13px] font-bold text-white shadow-md shadow-primary/25 transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        className,
      )}
    >
      <Icon name="payments" size={17} />
      {label}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
      <Icon name="open_in_new" size={14} />
    </a>
  )
}

/** Label/value pair for `<dl>` grids. */
export function Fact({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-indigo-50 bg-[#f1f3f9]/80 p-3">
      <dt className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">{label}</dt>
      <dd className="mt-1 text-[15px] font-semibold text-on-surface">{value}</dd>
      {hint ? <dd className="mt-0.5 text-[12px] text-on-surface-variant">{hint}</dd> : null}
    </div>
  )
}
