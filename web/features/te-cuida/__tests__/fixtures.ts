import type { OwnerTeCuidaDetail, OwnerTeCuidaFee } from '../types'

export const SIGNED = 'https://tubroki.com/pagar/tx-1?sig=abc'

export function makeFee(over: Partial<OwnerTeCuidaFee> = {}): OwnerTeCuidaFee {
  return {
    periodMonth: '2026-12',
    amountCop: 59000,
    dueDate: '2026-12-05',
    status: 'paid',
    statusLabel: 'Pagada',
    paidAt: '2026-12-03T15:00:00.000Z',
    payHref: null,
    ...over,
  }
}

export function makeDetail(over: Partial<OwnerTeCuidaDetail> = {}): OwnerTeCuidaDetail {
  return {
    administration: {
      id: 'adm-1',
      code: 'ADM-2026-0007',
      status: 'active',
      statusLabel: 'Activa',
      monthlyFeeCop: 59000,
      startedAt: '2026-11-25T15:00:00.000Z',
    },
    property: { id: 'prop-1', name: 'Apto 301', publicCode: 'TB-301', address: 'Calle 2 # 3-4', city: 'Cali' },
    contract: {
      code: 'TBK-2026-0007',
      startDate: '2026-11-01',
      endDate: '2027-10-31',
      rentCop: 2000000,
      adminFeeCop: 250000,
      adminIncludedInRent: false,
      paymentDueDay: 5,
      nextIpcAdjustmentDate: '2027-11-01',
      lastIpcAdjustmentDate: null,
      tenantShortName: 'Ana P.',
    },
    policy: { provider: 'SURA', numberMasked: '••••4821', validFrom: '2026-11-01', validUntil: '2027-10-31' },
    fees: [makeFee()],
    rent: [
      {
        periodMonth: '2026-12',
        expectedCop: 2250000,
        dueDate: '2026-12-05',
        status: 'reminded',
        statusLabel: 'Le recordamos al inquilino',
        proof: 'received',
        ownerConfirmedAt: null,
        reminders: [{ kind: 'T-5', sentAt: '2026-11-30T14:00:00.000Z' }],
      },
    ],
    milestones: [],
    incidents: [],
    timeline: [{ at: '2026-11-25T15:00:00.000Z', label: 'Creamos tu administración' }],
    ...over,
  }
}
