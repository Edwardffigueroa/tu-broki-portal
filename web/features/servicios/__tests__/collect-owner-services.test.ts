jest.mock('next/navigation', () => ({}))
jest.mock('@/web/use-queries/hooks/use-properties', () => ({}))

import { collectOwnerServices } from '@/web/features/servicios/use-owner-services'
import type { OwnerPropertyServices } from '@/web/use-queries/fetch-owner-service-tracks'
import { currentTrackCount, pendingPaymentCount } from '@/web/use-queries/fetch-owner-service-tracks'
import { makePayment, makeTrack } from './payment-fixtures'

const property = { id: 'p-1', name: 'Apto 301', address: 'Cra 1' } as OwnerPropertyServices['property']

describe('collectOwnerServices payments bucket', () => {
  const bundle: OwnerPropertyServices = {
    property,
    tracks: [
      makeTrack({ id: 'live' }),
      makeTrack({ id: 'old', isHistorical: true }),
      makeTrack({ id: 'unpaid', payment: makePayment({ orderId: 'o-1' }) }),
      makeTrack({ id: 'refunded', isHistorical: true, payment: makePayment({ orderId: 'o-2', status: 'refunded' }) }),
    ],
    legacyCards: [],
  }

  it('keeps unpaid purchases out of en curso and history', () => {
    const { current, history, payments } = collectOwnerServices([bundle])
    expect(current.map((r) => r.track.id)).toEqual(['live'])
    expect(history.map((r) => r.track.id)).toEqual(['old'])
    expect(payments.map((r) => r.payment.orderId).sort()).toEqual(['o-1', 'o-2'])
    expect(payments.every((r) => r.label === 'Apto 301')).toBe(true)
  })

  it('adds unlinked unpaid purchases', () => {
    const unlinked = [makeTrack({ id: 'u', payment: makePayment({ orderId: 'o-u' }) }), makeTrack({ id: 'u-paid' })]
    const { payments } = collectOwnerServices([], unlinked)
    expect(payments.map((r) => r.payment.orderId)).toEqual(['o-u'])
    expect(payments[0].label).toBe('Sin inmueble vinculado')
  })

  it('counters exclude unpaid purchases; pendingPaymentCount ignores refunded', () => {
    expect(currentTrackCount(bundle)).toBe(1)
    expect(pendingPaymentCount(bundle)).toBe(1)
  })
})
