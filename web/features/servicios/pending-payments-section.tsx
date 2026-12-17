'use client'

import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { PaymentTrackCard } from './payment-track-card'
import type { PaymentRow } from './payment-state'

/**
 * "Pagos por completar" — purchases the owner started and did not finish
 * (pending, declined, refunded). Without this the purchase was invisible.
 */
export function PendingPaymentsSection({
  rows,
  isLoading = false,
  isError = false,
  onRetryLoad,
}: {
  rows: readonly PaymentRow[]
  isLoading?: boolean
  isError?: boolean
  onRetryLoad?: () => void
}) {
  if (isLoading) {
    return <Skeleton className="h-32 w-full rounded-2xl" aria-label="Cargando tus pagos" />
  }
  if (isError) {
    return (
      <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3">
        <p className="text-[13px] font-medium text-red-700">No pudimos revisar tus pagos pendientes.</p>
        {onRetryLoad ? (
          <button type="button" onClick={onRetryLoad} className="text-[13px] font-semibold text-red-700 underline">
            Reintentar
          </button>
        ) : null}
      </div>
    )
  }
  if (rows.length === 0) return null

  return (
    <section className="flex flex-col gap-3" aria-labelledby="pagos-por-completar">
      <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3">
        <Icon name="payments" className="mt-0.5 shrink-0 text-amber-700" size={20} />
        <div>
          <h3 id="pagos-por-completar" className="text-[14px] font-bold text-on-surface">
            Pagos por completar ({rows.length})
          </h3>
          <p className="text-[12px] text-on-surface-variant">
            Tu servicio arranca cuando se confirma el pago. Retómalo aquí o escríbenos si necesitas ayuda.
          </p>
        </div>
      </div>
      {rows.map((row) => (
        <PaymentTrackCard key={row.payment.orderId} payment={row.payment} label={row.label} />
      ))}
    </section>
  )
}
