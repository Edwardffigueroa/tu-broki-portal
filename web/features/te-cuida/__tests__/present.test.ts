import {
  adminFeeLabel,
  adminStatusChip,
  daysUntil,
  feesSummary,
  formatFriendlyDate,
  formatPeriodMonth,
  incidentChip,
  monthlyFeeLabel,
  monthlyFeePitch,
  nextPayableFee,
  paymentDueDayLabel,
  proofBadge,
  reminderLabel,
  rentStatusChip,
  safePayHref,
  safeTeCuidaHref,
  sortMilestones,
  teCuidaAlert,
  teCuidaDetailPath,
} from '../present'
import type { OwnerIncidentStatus, OwnerRentStatus, OwnerTeCuidaStatus } from '../types'
import { SIGNED, makeDetail, makeFee } from './fixtures'

describe('safeTeCuidaHref', () => {
  it('accepts in-app Te Cuida paths', () => {
    expect(safeTeCuidaHref('/servicios/te-cuida/adm-1?inmueble=prop-1')).toBe('/servicios/te-cuida/adm-1?inmueble=prop-1')
  })
  it.each([
    null,
    undefined,
    '',
    'https://evil.com/servicios/te-cuida/x',
    '//evil.com/servicios/te-cuida/x',
    '/servicios/addon/x',
    '/servicios/te-cuida/../../admin',
    'javascript:alert(1)',
  ])('rejects %p', (href) => {
    expect(safeTeCuidaHref(href)).toBeNull()
  })
})

describe('safePayHref', () => {
  it('accepts absolute https signed links', () => {
    expect(safePayHref(SIGNED)).toBe(SIGNED)
  })
  it.each([null, '/pagar/tx-1', 'http://tubroki.com/pagar/tx', 'javascript:alert(1)', 'https://'])('rejects %p', (href) => {
    expect(safePayHref(href)).toBeNull()
  })
})

describe('dates and money', () => {
  it('formats calendar dates without zone shift', () => {
    expect(formatFriendlyDate('2026-11-25')).toBe('25 nov 2026')
    expect(formatFriendlyDate('2026-12-01', { withYear: false })).toBe('1 dic')
  })
  it('formats instants in Bogotá', () => {
    // 03:00 UTC on the 26th is still the 25th in Bogotá.
    expect(formatFriendlyDate('2026-11-26T03:00:00.000Z')).toBe('25 nov 2026')
    expect(formatFriendlyDate('2026-11-26T06:00:00.000Z')).toBe('26 nov 2026')
  })
  it('returns null for junk', () => {
    expect(formatFriendlyDate(null)).toBeNull()
    expect(formatFriendlyDate('mañana')).toBeNull()
  })
  it('formats periods', () => {
    expect(formatPeriodMonth('2026-12')).toBe('Diciembre 2026')
    expect(formatPeriodMonth('raro')).toBe('raro')
  })
  it('price comes from monthlyFeeCop', () => {
    expect(monthlyFeeLabel(59000)).toBe('$59.000 COP al mes')
    expect(monthlyFeeLabel(65000)).toBe('$65.000 COP al mes')
    expect(monthlyFeePitch(59000)).toBe('Pagas $59.000 COP al mes. Sin comisiones. Tú decides hasta cuándo.')
  })
  it('daysUntil counts Bogotá calendar days', () => {
    expect(daysUntil('2026-12-31', new Date('2026-12-21T15:00:00.000Z'))).toBe(10)
    expect(daysUntil('2026-12-20', new Date('2026-12-21T15:00:00.000Z'))).toBe(-1)
  })
  it('contract labels', () => {
    expect(paymentDueDayLabel(5)).toBe('Hasta el día 5 de cada mes')
    const contract = makeDetail().contract
    expect(adminFeeLabel(contract)).toBe('$250.000 COP aparte del canon')
    expect(adminFeeLabel({ ...contract, adminIncludedInRent: true })).toBe('Incluida en el canon ($250.000 COP)')
    expect(adminFeeLabel({ ...contract, adminFeeCop: 0 })).toBe('No aplica')
  })
})

describe('chips', () => {
  it('every administration status has a chip', () => {
    const all: OwnerTeCuidaStatus[] = ['activating', 'active', 'in_arrears', 'suspended', 'renewal', 'ended']
    for (const status of all) expect(adminStatusChip(status).icon).toBeTruthy()
    expect(adminStatusChip('in_arrears').tone).toBe('danger')
  })
  it('every rent status has a chip', () => {
    const all: OwnerRentStatus[] = ['upcoming', 'reminded', 'in_review', 'paid', 'late', 'escalated', 'covered_by_policy', 'rejected_by_policy']
    for (const status of all) expect(rentStatusChip(status).icon).toBeTruthy()
  })
  it('every incident status has a chip; approval wins', () => {
    const all: OwnerIncidentStatus[] = ['received', 'sura_scheduled', 'quoting', 'awaiting_your_approval', 'approved', 'not_approved', 'in_progress', 'resolved', 'cancelled']
    for (const status of all) expect(incidentChip(status, false).icon).toBeTruthy()
    expect(incidentChip('resolved', false).tone).toBe('success')
    expect(incidentChip('received', true).tone).toBe('warning')
  })
  it('proof and reminders', () => {
    expect(proofBadge('none')).toBeNull()
    expect(proofBadge('validated')?.label).toBe('Comprobante validado')
    expect(reminderLabel({ kind: 'T-5', sentAt: '2026-11-25T15:00:00.000Z' })).toBe('Recordatorio 5 días antes · 25 nov')
  })
})

describe('fees', () => {
  const open = makeFee({ periodMonth: '2027-01', dueDate: '2027-01-05', status: 'pending', statusLabel: 'Por pagar', paidAt: null, payHref: SIGNED })
  it('nextPayableFee needs an open, safe link', () => {
    expect(nextPayableFee([makeFee()])).toBeNull()
    expect(nextPayableFee([{ ...open, payHref: '/pagar/tx' }])).toBeNull()
    expect(nextPayableFee([open])).toBe(open)
  })
  it('summary', () => {
    expect(feesSummary([]).value).toBe('Sin cuotas')
    expect(feesSummary([makeFee()]).value).toBe('Al día')
    expect(feesSummary([open]).value).toBe('$59.000 COP')
    expect(feesSummary([{ ...open, status: 'overdue' }]).tone).toBe('danger')
  })
  it('alert asks to pay the first fee while activating', () => {
    const alert = teCuidaAlert(makeDetail({
      administration: { ...makeDetail().administration, status: 'activating', statusLabel: 'Falta pagar tu primera cuota' },
      fees: [open],
    }))
    expect(alert?.title).toBe('Paga tu primera cuota y arrancamos')
    expect(alert?.fee).toBe(open)
  })
  it('no alert when all is fine', () => {
    expect(teCuidaAlert(makeDetail())).toBeNull()
  })
  it('suspended without link points to the advisor', () => {
    const alert = teCuidaAlert(makeDetail({
      administration: { ...makeDetail().administration, status: 'suspended', statusLabel: 'Suspendida' },
    }))
    expect(alert?.fee).toBeNull()
    expect(alert?.body).toContain('asesor')
  })
})

describe('milestones and paths', () => {
  it('pending first, then by date', () => {
    const sorted = sortMilestones([
      { type: 'contract_end', label: 'Fin', dueDate: '2027-10-31', status: 'pending' },
      { type: 'ipc_adjustment', label: 'IPC', dueDate: '2026-01-01', status: 'done' },
      { type: 'policy_renewal', label: 'Póliza', dueDate: '2027-09-30', status: 'pending' },
    ])
    expect(sorted.map((m) => m.label)).toEqual(['Póliza', 'Fin', 'IPC'])
  })
  it('detail path', () => {
    expect(teCuidaDetailPath('adm-1', 'prop-1')).toBe('/servicios/te-cuida/adm-1?inmueble=prop-1')
    expect(teCuidaDetailPath('adm-1')).toBe('/servicios/te-cuida/adm-1')
  })
})
