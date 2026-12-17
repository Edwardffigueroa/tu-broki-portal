/**
 * Purchases not yet paid (portal-contratacion-autogestionada): pending,
 * declined or refunded. Pure helpers, free of React/Next for node Jest tests.
 */
import type { OwnerServicePayment, OwnerServicePaymentStatus, OwnerServiceTrack } from './types'

export const UNLINKED_PROPERTY_LABEL = 'Sin inmueble vinculado'

export type PaymentRow = {
  track: OwnerServiceTrack
  payment: OwnerServicePayment
  /** Property short label, or "Sin inmueble vinculado". */
  label: string
}

export type PaymentChip = { label: string; icon: string; className: string }

const CHIPS: Record<OwnerServicePaymentStatus, PaymentChip> = {
  pending: { label: 'Pago pendiente', icon: 'hourglass_top', className: 'bg-amber-50 text-amber-800' },
  declined: { label: 'Pago rechazado', icon: 'credit_card_off', className: 'bg-red-50 text-red-700' },
  refunded: { label: 'Pago reembolsado', icon: 'payments', className: 'bg-slate-100 text-slate-700' },
}

export function paymentChip(status: OwnerServicePaymentStatus): PaymentChip {
  return CHIPS[status] ?? CHIPS.pending
}

/** A track is a "payment" track while its order is not paid. */
export function isPaymentTrack(track: Pick<OwnerServiceTrack, 'payment'>): boolean {
  return Boolean(track.payment)
}

/** One line telling the owner what happened and what they can do. */
export function paymentHint(payment: OwnerServicePayment): string {
  switch (payment.status) {
    case 'declined':
      return 'No se hizo ningún cobro. Puedes intentarlo de nuevo con otra tarjeta o medio de pago.'
    case 'refunded':
      return 'Te devolvimos este pago. Si todavía lo necesitas, contrata el servicio de nuevo.'
    default:
      return 'Empezaste este pago y no se ha confirmado. Si no lo terminaste, puedes retomarlo.'
  }
}

export const resultHref = (orderId: string) => `/contratar/resultado?orden=${encodeURIComponent(orderId)}`

export const contractAgainHref = (offerId: string | null) =>
  offerId ? `/contratar/${encodeURIComponent(offerId)}` : '/servicios'

/**
 * Every unpaid purchase across the owner's properties plus the ones without a
 * property, newest first, one row per order.
 */
export function collectPaymentRows(
  bundles: ReadonlyArray<{ tracks: readonly OwnerServiceTrack[]; label: string }>,
  unlinked: readonly OwnerServiceTrack[] = [],
): PaymentRow[] {
  const rows = new Map<string, PaymentRow>()
  const add = (track: OwnerServiceTrack, label: string) => {
    const payment = track.payment
    if (!payment || rows.has(payment.orderId)) return
    rows.set(payment.orderId, { track, payment, label })
  }
  for (const bundle of bundles) for (const track of bundle.tracks) add(track, bundle.label)
  for (const track of unlinked) add(track, UNLINKED_PROPERTY_LABEL)
  return [...rows.values()].sort((a, b) => b.payment.createdAt.localeCompare(a.payment.createdAt))
}

/** Pending or declined payment of the same self-service offer (checkout banner). */
export function findOpenPaymentForOffer(rows: readonly PaymentRow[], offerId: string): PaymentRow | null {
  return rows.find((r) => r.payment.offerId === offerId && r.payment.status !== 'refunded') ?? null
}
