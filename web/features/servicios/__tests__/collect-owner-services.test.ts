jest.mock('next/navigation', () => ({}))
jest.mock('@/web/use-queries/hooks/use-properties', () => ({}))

import { collectAllOwnerRows, collectOwnerServices } from '@/web/features/servicios/use-owner-services'
import { ownedSectionCount, ownedTotalCount, sectionEntries } from '@/web/features/servicios/section-entries'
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

describe('collectAllOwnerRows (ops-18: Ya contratado includes services without a property)', () => {
  it('lists paid unlinked services as current or history, never unpaid ones', () => {
    const unlinked = [
      makeTrack({ id: 'gc', kind: 'package', title: 'Todo para arrendar' }),
      makeTrack({ id: 'gc-old', kind: 'package', title: 'Todo para arrendar', isHistorical: true }),
      makeTrack({ id: 'gc-unpaid', kind: 'package', title: 'Todo para arrendar', payment: makePayment({ orderId: 'o-x' }) }),
    ]
    const { current, history } = collectAllOwnerRows([], unlinked)
    expect(current.map((r) => r.track.id)).toEqual(['gc'])
    expect(current[0].label).toBe('Sin inmueble vinculado')
    expect(history.map((r) => r.track.id)).toEqual(['gc-old'])
  })

  it('a Gestión completa bought without a property shows up in that section', () => {
    const unlinked = [makeTrack({ id: 'gc', kind: 'package', title: 'Todo para arrendar' })]
    const { current } = collectAllOwnerRows([], unlinked)
    expect(sectionEntries(current, 'gestion-completa').map((e) => e.track.id)).toContain('gc')
  })

  it('the side menu counts a paid Gestión completa that has no property yet', () => {
    const unlinked = [makeTrack({ id: 'gc', kind: 'package', title: 'Todo para arrendar', status: 'active' })]
    expect(ownedSectionCount(collectOwnerServices([]).current, 'gestion-completa')).toBe(0)
    expect(ownedSectionCount(collectAllOwnerRows([], unlinked).current, 'gestion-completa')).toBe(1)
  })
})

describe('ownedTotalCount (menu: Servicios contratados)', () => {
  it('adds up the sections without counting a service twice', () => {
    const rows = [
      // Its title matches both Publicaciones and Contratos: one service.
      { track: makeTrack({ id: 'mix', kind: 'service', title: 'Publicación y contrato', status: 'active' }), label: 'Apto' },
      { track: makeTrack({ id: 'gc', kind: 'package', title: 'Todo para arrendar', status: 'active' }), label: 'Apto' },
      { track: makeTrack({ id: 'wish', kind: 'service', title: 'Contrato', status: 'pending' }), label: 'Apto' },
    ]
    expect(ownedTotalCount(rows)).toBe(2)
  })
})
