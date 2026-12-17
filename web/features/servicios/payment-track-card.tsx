'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { formatCop } from '@/web/features/checkout/format'
import {
  checkoutErrorMessage,
  resolveCheckoutRedirect,
  useRetryCheckout,
} from '@/web/use-queries/hooks/use-checkout'
import { waAsesorHref } from './catalog'
import { formatCoDate } from './present'
import { contractAgainHref, paymentChip, paymentHint, resultHref } from './payment-state'
import type { OwnerServicePayment } from './types'

/** Actions of an unpaid purchase: retry, see status, contract again, advisor. */
export function PaymentActions({
  payment,
  layout = 'row',
}: {
  payment: OwnerServicePayment
  layout?: 'row' | 'stack'
}) {
  const retry = useRetryCheckout()
  const [error, setError] = useState<string | null>(null)

  async function onRetry() {
    setError(null)
    try {
      const res = await retry.mutateAsync(payment.orderId)
      window.location.assign(resolveCheckoutRedirect(res.checkoutUrl, res.orderId))
    } catch (e) {
      setError(checkoutErrorMessage(e instanceof Error ? e.message : undefined))
    }
  }

  const advisor = waAsesorHref(`Hola, necesito ayuda con mi pago de ${payment.itemName}.`)
  const canRetry = payment.retryable && payment.status !== 'refunded'

  return (
    <div className="flex flex-col gap-2">
      <div className={cn('flex flex-wrap gap-2', layout === 'stack' && 'flex-col')}>
        {canRetry ? (
          <button
            type="button"
            onClick={onRetry}
            disabled={retry.isPending}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-[14px] font-semibold text-white disabled:opacity-60"
          >
            <Icon name="refresh" size={18} />
            {retry.isPending ? 'Abriendo el pago…' : 'Reintentar el pago'}
          </button>
        ) : null}
        {payment.status === 'refunded' || !payment.retryable ? (
          <Link
            href={contractAgainHref(payment.offerId)}
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[14px] font-semibold text-white"
          >
            Contratar de nuevo
          </Link>
        ) : null}
        <Link
          href={resultHref(payment.orderId)}
          className="inline-flex h-11 items-center justify-center rounded-full border border-indigo-100 px-5 text-[14px] font-semibold text-primary"
        >
          Ver estado
        </Link>
        <a
          href={advisor}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center justify-center rounded-full px-3 text-[13px] font-semibold text-on-surface-variant underline underline-offset-2"
        >
          Hablar con un asesor
        </a>
      </div>
      {error ? (
        <p role="alert" className="text-[13px] font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** Card of a purchase that is not paid yet (Mis servicios). */
export function PaymentTrackCard({ payment, label }: { payment: OwnerServicePayment; label: string }) {
  const chip = paymentChip(payment.status)
  return (
    <article
      aria-label={`${payment.itemName}: ${chip.label}`}
      className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[17px] font-semibold text-on-surface">{payment.itemName}</p>
          <p className="truncate text-[12px] text-on-surface-variant">
            {formatCop(payment.amountCop)} · {label} · {formatCoDate(payment.createdAt)}
          </p>
        </div>
        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold',
            chip.className,
          )}
        >
          <Icon name={chip.icon} size={14} />
          {chip.label}
        </span>
      </div>
      <p className="text-[13px] text-on-surface-variant">{paymentHint(payment)}</p>
      <PaymentActions payment={payment} />
    </article>
  )
}

/** Service detail of an unpaid purchase: what was bought and how to finish paying. */
export function PaymentHero({ payment, label }: { payment: OwnerServicePayment; label: string }) {
  const chip = paymentChip(payment.status)
  return (
    <section
      aria-labelledby="pago-servicio"
      className="flex flex-col gap-4 rounded-3xl border border-primary-fixed/40 bg-white p-5 shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]"
    >
      <span
        className={cn(
          'inline-flex items-center gap-1 self-start rounded-full px-2.5 py-1 text-[11px] font-bold',
          chip.className,
        )}
      >
        <Icon name={chip.icon} size={14} />
        {chip.label}
      </span>
      <div>
        <h2 id="pago-servicio" className="text-[20px] font-bold text-on-surface">
          {payment.itemName}
        </h2>
        <p className="text-[13px] text-on-surface-variant">
          {formatCop(payment.amountCop)} · un solo pago · {label}
        </p>
        <p className="text-[12px] text-on-surface-variant">Iniciado el {formatCoDate(payment.createdAt)}</p>
      </div>
      <p className="text-[14px] text-on-surface">{paymentHint(payment)}</p>
      <p className="text-[13px] text-on-surface-variant">
        Cuando se confirme el pago, tu servicio arranca y te asignamos un agente que te escribe por WhatsApp.
      </p>
      <PaymentActions payment={payment} />
    </section>
  )
}
