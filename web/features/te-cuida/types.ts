/**
 * ops-21 (F4/F5): owner view of a TuBroki Te Cuida administration.
 * Hand copy of `OwnerTeCuidaDetail` in tu-broki-app
 * (`backend/domain/contracted-services/owner-te-cuida-detail.ts`). Keep names in sync.
 * Read-only, whitelisted: no tenant contact data, no proof files, no message payloads.
 */

export type TeCuidaIncidentKind = 'damage_incident' | 'tenant_request'
export type TeCuidaMilestoneType = 'policy_renewal' | 'ipc_adjustment' | 'contract_end' | 'voluntary_cancellation'
export type OwnerTeCuidaStatus = 'activating' | 'active' | 'in_arrears' | 'suspended' | 'renewal' | 'ended'
export type OwnerFeeStatus = 'upcoming' | 'pending' | 'paid' | 'overdue' | 'waived'
export type OwnerRentStatus =
  | 'upcoming'
  | 'reminded'
  | 'in_review'
  | 'paid'
  | 'late'
  | 'escalated'
  | 'covered_by_policy'
  | 'rejected_by_policy'
export type OwnerRentProof = 'none' | 'received' | 'validated' | 'rejected'
export type OwnerRentReminderKind = 'T-5' | 'D0' | 'D+1' | 'D+5' | 'D+10'
export type OwnerMilestoneStatus = 'pending' | 'done' | 'missed'
export type OwnerIncidentStatus =
  | 'received'
  | 'sura_scheduled'
  | 'quoting'
  | 'awaiting_your_approval'
  | 'approved'
  | 'not_approved'
  | 'in_progress'
  | 'resolved'
  | 'cancelled'

/**
 * Calendar dates (`startDate`, `dueDate`, `validUntil`…) are `YYYY-MM-DD` and are shown as is;
 * instants (`startedAt`, `paidAt`, `sentAt`, `createdAt`, `at`…) are ISO and shown in Bogotá.
 * `fees[].payHref` is the absolute signed landing URL, only for open payments.
 */
export type OwnerTeCuidaDetail = {
  administration: {
    id: string
    code: string
    status: OwnerTeCuidaStatus
    statusLabel: string
    monthlyFeeCop: number
    startedAt: string | null
  }
  property: { id: string; name: string; publicCode: string | null; address: string; city: string }
  contract: {
    code: string | null
    startDate: string
    endDate: string
    rentCop: number
    adminFeeCop: number
    adminIncludedInRent: boolean
    paymentDueDay: number
    nextIpcAdjustmentDate: string | null
    lastIpcAdjustmentDate: string | null
    tenantShortName: string | null
  }
  policy: { provider: string; numberMasked: string | null; validFrom: string; validUntil: string }
  fees: Array<{
    periodMonth: string
    amountCop: number
    dueDate: string
    status: OwnerFeeStatus
    statusLabel: string
    paidAt: string | null
    payHref: string | null
  }>
  rent: Array<{
    periodMonth: string
    expectedCop: number
    dueDate: string
    status: OwnerRentStatus
    statusLabel: string
    proof: OwnerRentProof
    ownerConfirmedAt: string | null
    reminders: Array<{ kind: OwnerRentReminderKind; sentAt: string }>
  }>
  milestones: Array<{ type: TeCuidaMilestoneType; label: string; dueDate: string; status: OwnerMilestoneStatus }>
  incidents: Array<{
    code: string
    title: string
    kind: TeCuidaIncidentKind
    status: OwnerIncidentStatus
    statusLabel: string
    needsYourApproval: boolean
    createdAt: string
  }>
  timeline: Array<{ at: string; label: string }>
  /** ops-23: the 5 activation steps and what you can do now (optional: older cores omit it). */
  onboarding?: OwnerTeCuidaOnboarding
}

export type OwnerTeCuidaPhaseKey = 'decision' | 'policy_contract' | 'first_fee' | 'authorization' | 'active'
export type OwnerAuthorizationStatus = 'pending' | 'sent' | 'in_review' | 'signed' | 'not_required'

export type OwnerTeCuidaOnboarding = {
  steps: Array<{ key: OwnerTeCuidaPhaseKey; title: string; status: 'done' | 'current' | 'upcoming'; note: string | null }>
  doneCount: number
  total: number
  allDone: boolean
  firstFee: { amountCop: number; dueDate: string; payHref: string | null; overdue: boolean } | null
  authorization: { status: OwnerAuthorizationStatus; signedAt: string | null; canSign: boolean }
  terms: { version: number; title: string; sections: Array<{ title: string; paragraphs: string[] }> }
}

// Portal-only aliases (derived, so they never drift from the contract above).
export type OwnerTeCuidaFee = OwnerTeCuidaDetail['fees'][number]
export type OwnerRentCycle = OwnerTeCuidaDetail['rent'][number]
export type OwnerTeCuidaMilestone = OwnerTeCuidaDetail['milestones'][number]
export type OwnerTeCuidaIncident = OwnerTeCuidaDetail['incidents'][number]
