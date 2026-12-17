'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { resultHref } from '@/web/features/servicios/payment-state'
import { useOpenPaymentForOffer } from '@/web/features/servicios/use-pending-payments'
import {
  checkoutErrorMessage,
  resolveCheckoutRedirect,
  useRetryCheckout,
} from '@/web/use-queries/hooks/use-checkout'
import { formatCop } from './format'

/**
 * On /contratar/<offerId>: the owner already started a payment of this offer
 * that is pending or was declined. Offer to resume it; a new purchase is still
 * allowed below.
 */
export function OpenPaymentBanner({ offerId }: { offerId: string }) {
  const { row } = useOpenPaymentForOffer(offerId)
  const retry = useRetryCheckout()
  const [error, setError] = useState<string | null>(null)
  if (!row) return null
  const { payment, label } = row
  const declined = payment.status === 'declined'

  async function onRetry() {
    setError(null)
    try {
      const res = await retry.mutateAsync(payment.orderId)
      window.location.assign(resolveCheckoutRedirect(res.checkoutUrl, res.orderId))
    } catch (e) {
      setError(checkoutErrorMessage(e instanceof Error ? e.message : undefined))
    }
  }

  return (
    <section
      aria-labelledby="pago-abierto"
      className="flex flex-col gap-3 rounded-3xl border border-amber-200 bg-amber-50/70 p-5"
    >
      <div className="flex items-start gap-3">
        <Icon name={declined ? 'credit_card_off' : 'hourglass_top'} className="mt-0.5 shrink-0 text-amber-700" size={22} />
        <div>
          <h2 id="pago-abierto" className="text-[15px] font-bold text-on-surface">
            {declined ? 'Tu último pago de este servicio no se aprobó' : 'Tienes un pago pendiente de este servicio'}
          </h2>
          <p className="text-[13px] text-on-surface-variant">
            {formatCop(payment.amountCop)} · {label}. Retómalo para no pagar dos veces, o sigue abajo si quieres hacer una compra nueva.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {payment.retryable ? (
          <button
            type="button"
            onClick={onRetry}
            disabled={retry.isPending}
            className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-[14px] font-semibold text-white disabled:opacity-60"
          >
            {retry.isPending ? 'Abriendo el pago…' : 'Retomar el pago'}
          </button>
        ) : null}
        <Link
          href={resultHref(payment.orderId)}
          className="inline-flex h-11 items-center rounded-full border border-indigo-100 bg-white px-5 text-[14px] font-semibold text-primary"
        >
          Ver estado
        </Link>
      </div>
      {error ? (
        <p role="alert" className="text-[13px] font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </section>
  )
}
