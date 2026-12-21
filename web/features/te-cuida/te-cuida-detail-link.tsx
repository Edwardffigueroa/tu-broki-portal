import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { safeTeCuidaHref } from './present'
import type { OwnerTeCuidaLink } from '@/web/features/servicios/types'

/**
 * ops-21 (D10): «Ver detalle» of a Te Cuida administration. Renders nothing until the
 * administration exists or when the href is not an in-app Te Cuida path.
 * `relative z-10` keeps it above a card's stretched main link (no nested `<a>`).
 */
export function TeCuidaDetailLink({
  link,
  variant = 'primary',
  className,
}: {
  link: OwnerTeCuidaLink | null | undefined
  variant?: 'primary' | 'secondary'
  className?: string
}) {
  const href = safeTeCuidaHref(link?.detailHref)
  if (!href) return null
  return (
    <Link
      href={href}
      aria-label="Ver detalle de tu administración TuBroki Te Cuida"
      className={cn(
        'relative z-10 inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        variant === 'primary'
          ? 'bg-primary text-white shadow-sm shadow-primary/25 hover:bg-primary/90'
          : 'border border-indigo-100 bg-white text-primary hover:bg-primary-fixed/40',
        className,
      )}
    >
      <Icon name="receipt_long" size={15} />
      Ver detalle
    </Link>
  )
}
