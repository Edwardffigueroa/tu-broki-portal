import {
  collectPaymentRows,
  contractAgainHref,
  findOpenPaymentForOffer,
  isPaymentTrack,
  paymentChip,
  resultHref,
  UNLINKED_PROPERTY_LABEL,
} from '@/web/features/servicios/payment-state'
import { makePayment, makeTrack } from './payment-fixtures'

describe('payment-state', () => {
  it('maps each status to its chip', () => {
    expect(paymentChip('pending').label).toBe('Pago pendiente')
    expect(paymentChip('declined').label).toBe('Pago rechazado')
    expect(paymentChip('refunded').label).toBe('Pago reembolsado')
  })

  it('detects payment tracks', () => {
    expect(isPaymentTrack(makeTrack())).toBe(false)
    expect(isPaymentTrack(makeTrack({ payment: makePayment() }))).toBe(true)
    expect(isPaymentTrack(makeTrack({ payment: null }))).toBe(false)
  })

  it('collects unpaid purchases from properties and unlinked, newest first, one per order', () => {
    const a = makeTrack({ id: 'a', payment: makePayment({ orderId: 'o-a', createdAt: '2026-12-01T00:00:00Z' }) })
    const paid = makeTrack({ id: 'paid' })
    const b = makeTrack({
      id: 'b',
      propertyId: null as unknown as string,
      payment: makePayment({ orderId: 'o-b', status: 'declined', createdAt: '2026-12-10T00:00:00Z' }),
    })
    const dup = makeTrack({ id: 'dup', payment: makePayment({ orderId: 'o-a' }) })
    const rows = collectPaymentRows([{ tracks: [a, paid, dup], label: 'Apto 301' }], [b])
    expect(rows.map((r) => r.payment.orderId)).toEqual(['o-b', 'o-a'])
    expect(rows[0].label).toBe(UNLINKED_PROPERTY_LABEL)
    expect(rows[1].label).toBe('Apto 301')
  })

  it('finds an open (pending/declined) payment for an offer, never a refunded one', () => {
    const refunded = makeTrack({ payment: makePayment({ orderId: 'r', status: 'refunded' }) })
    const other = makeTrack({ payment: makePayment({ orderId: 'x', offerId: 'otra' }) })
    const rows = collectPaymentRows([{ tracks: [refunded, other], label: 'L' }])
    expect(findOpenPaymentForOffer(rows, 'gestion-completa')).toBeNull()
    const open = makeTrack({ payment: makePayment({ orderId: 'd', status: 'declined' }) })
    const rows2 = collectPaymentRows([{ tracks: [refunded, open], label: 'L' }])
    expect(findOpenPaymentForOffer(rows2, 'gestion-completa')?.payment.orderId).toBe('d')
  })

  it('builds hrefs', () => {
    expect(resultHref('o 1')).toBe('/contratar/resultado?orden=o%201')
    expect(contractAgainHref('gestion-completa')).toBe('/contratar/gestion-completa')
    expect(contractAgainHref(null)).toBe('/servicios')
  })
})
