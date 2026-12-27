import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { safeTeCuidaHref } from './present'
import type { OwnerTeCuidaLink } from '@/web/features/servicios/types'

// ops-23: the pending step becomes the button, so you act without waiting for your asesor.
const PENDING_ACTION = {
  pay: { label: 'Pagar primera cuota', icon: 'payments', anchor: 'activacion' },
  sign: { label: 'Firmar autorización', icon: 'draw', anchor: 'activacion' },
  pay_and_sign: { label: 'Pagar y firmar', icon: 'task_alt', anchor: 'activacion' },
  // Suspended after having been active: the open fee is in «Tus cuotas».
  pay_fee: { label: 'Pagar cuota', icon: 'payments', anchor: 'cuotas' },
} as const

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
  const action = link?.pendingAction ? PENDING_ACTION[link.pendingAction] : null
  return (
    <Link
      href={action && !href.includes('#') ? `${href}#${action.anchor}` : href}
      aria-label={action ? `${action.label} de tu TuBroki Te Cuida` : 'Ver detalle de tu administración TuBroki Te Cuida'}
      className={cn(
        'relative z-10 inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        variant === 'primary'
          ? 'bg-primary text-white shadow-sm shadow-primary/25 hover:bg-primary/90'
          : 'border border-indigo-100 bg-white text-primary hover:bg-primary-fixed/40',
        className,
      )}
    >
      <Icon name={action?.icon ?? 'receipt_long'} size={15} />
      {action?.label ?? 'Ver detalle'}
    </Link>
  )
}
