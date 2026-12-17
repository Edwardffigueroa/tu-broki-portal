import type { OwnerServicePayment, OwnerServiceTrack } from '@/web/features/servicios/types'

/** Fixture matching contract C1 (OwnerServiceTrack.payment). */
export function makePayment(over: Partial<OwnerServicePayment> = {}): OwnerServicePayment {
  return {
    orderId: 'ord-1',
    status: 'pending',
    retryable: true,
    offerId: 'gestion-completa',
    itemName: 'Todo para arrendar',
    amountCop: 629000,
    createdAt: '2026-12-15T15:00:00.000Z',
    ...over,
  }
}

export function makeTrack(over: Partial<OwnerServiceTrack> = {}): OwnerServiceTrack {
  return {
    id: 'trk-1',
    propertyId: 'p-1',
    kind: 'package',
    title: 'Todo para arrendar',
    payerLabel: 'Tú pagas',
    status: 'in_progress',
    statusLabel: 'En curso',
    statusDetail: null,
    attention: null,
    progressPercent: 20,
    phase: null,
    lastMilestone: null,
    startedAt: '2026-12-10T15:00:00.000Z',
    closedAt: null,
    isHistorical: false,
    children: [],
    steps: [],
    currentTasks: [],
    currentServiceTitle: null,
    ...over,
  }
}
