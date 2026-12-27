export type OwnerServiceStatus =
  | 'pending'
  | 'in_progress'
  | 'active'
  | 'done'
  | 'not_contracted'

export type OwnerTrackKind = 'package' | 'service' | 'insurance_policy' | 'te_cuida'
export type OwnerStepStatus = 'done' | 'current' | 'upcoming'
export type OwnerTaskActor = 'tubroki' | 'owner' | 'partner'

export type OwnerServiceStep = {
  id: string
  title: string
  serviceTitle: string
  status: OwnerStepStatus
  note: string | null
  /** ops-20: owner-visible tasks of done / current steps. */
  tasks?: OwnerStepTask[]
  /** ops-20: applicants under «En atención a interesados». */
  applicants?: OwnerApplicantsSummary
}

/** ops-20: portal publication the owner can copy (code) and open (link). */
export type OwnerPublication = { portalName: string; code: string | null; link: string | null }

export type OwnerStepTask = {
  id: string
  label: string
  status: OwnerStepStatus
  actor: OwnerTaskActor
  publication?: OwnerPublication
}

export type OwnerApplicantOutcome = 'active' | 'won' | 'discarded' | 'withdrew'

export type OwnerApplicantPerson = {
  key: string
  name: string
  label: string
  step: number
  total: number
  outcome: OwnerApplicantOutcome
  insurancePhaseLabel?: string
}

export type OwnerServiceChild = {
  id: string
  kind: 'insurance_policy' | 'te_cuida'
  title: string
  payerLabel: string
  status: OwnerServiceStatus
  statusLabel: string
  statusDetail: string | null
  attention: 'warning' | 'destructive' | null
  lastMilestone: { label: string; at: string } | null
  progressPercent: number | null
  phase: { current: number; total: number; name: string | null } | null
  steps: OwnerServiceStep[]
  /** ops-19: policy only — each tenant in the request with their insurer phase. */
  tenants?: OwnerPolicyTenant[]
  /** ops-21: Te Cuida only, once the administration exists (detail page link). */
  teCuida?: OwnerTeCuidaLink
}

/**
 * ops-21 (D11): the only internal id the snapshot exposes, on purpose.
 * `detailHref` = `/servicios/te-cuida/:administrationId?inmueble=:propertyId`, built by the app.
 */
export type OwnerTeCuidaLink = {
  administrationId: string
  detailHref: string
  /** ops-23: what you can do now to activate Te Cuida (opens the detail at the paso a paso). */
  pendingAction?: 'pay' | 'sign' | 'pay_and_sign' | 'pay_fee' | null
}

export type OwnerPolicyTenant = { name: string; phase: string | null; phaseLabel: string }

/** ops-19: applicants by visible status; hidden ones only turn on `contacting`. */
export type OwnerApplicantsSummary = {
  byStatus: Array<{ status: string; label: string; count: number }>
  total: number
  contacting: boolean
  /** ops-20: short name + step on the 5-step ladder. */
  people?: OwnerApplicantPerson[]
  more?: number
}

/** ops-19: «Contrato y firma» as the owner sees it. */
export type OwnerContractView =
  | { kind: 'pending' }
  | { kind: 'insurer'; tenantPhase: string | null; tenantName?: string; nextStep: string; done: boolean; note?: string }
  | { kind: 'tubroki'; steps: Array<{ key: string; label: string; done: boolean }> }

export type OwnerServiceTask = {
  id: string
  label: string
  status: OwnerStepStatus
  actor: OwnerTaskActor
}

/**
 * Purchase not yet paid (portal-contratacion-autogestionada). Present on a track
 * whose order is still pending, was declined or was refunded.
 */
export type OwnerServicePaymentStatus = 'pending' | 'declined' | 'refunded'

export type OwnerServicePayment = {
  orderId: string
  status: OwnerServicePaymentStatus
  retryable: boolean
  offerId: string | null
  itemName: string
  amountCop: number
  createdAt: string
}

export type OwnerServiceTrack = {
  id: string
  propertyId: string
  kind: OwnerTrackKind
  title: string
  payerLabel: string
  status: OwnerServiceStatus
  statusLabel: string
  statusDetail: string | null
  attention: 'warning' | 'destructive' | null
  progressPercent: number | null
  phase: { current: number; total: number; name: string | null } | null
  lastMilestone: { label: string; at: string } | null
  startedAt: string
  closedAt: string | null
  isHistorical: boolean
  children: OwnerServiceChild[]
  steps: OwnerServiceStep[]
  currentTasks: OwnerServiceTask[]
  currentServiceTitle: string | null
  payment?: OwnerServicePayment | null
  applicantsSummary?: OwnerApplicantsSummary
  contractView?: OwnerContractView
  /** ops-21: Te Cuida only, once the administration exists (detail page link). */
  teCuida?: OwnerTeCuidaLink
}

export type OwnerServiceTracksView = {
  propertyId: string
  tracks: OwnerServiceTrack[]
  generatedAt: string
}
