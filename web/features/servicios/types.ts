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
}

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
}

export type OwnerServiceTracksView = {
  propertyId: string
  tracks: OwnerServiceTrack[]
  generatedAt: string
}
