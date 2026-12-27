/**
 * ops-21 (F5): pure presentation for the owner Te Cuida detail. No React, testable in node.
 * Dates: `YYYY-MM-DD` are calendar dates (no zone shift); ISO date-times are shown in
 * Bogotá (UTC-5, no DST since 1993).
 */
import { formatCop } from '@/web/features/checkout/format'
import type {
  OwnerIncidentStatus,
  OwnerMilestoneStatus,
  OwnerRentProof,
  OwnerRentReminderKind,
  OwnerRentStatus,
  OwnerTeCuidaDetail,
  OwnerTeCuidaFee,
  OwnerFeeStatus,
  OwnerTeCuidaMilestone,
  OwnerTeCuidaStatus,
  TeCuidaIncidentKind,
} from './types'

export type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral'

/** Chip classes per tone (AA contrast on white). Always paired with text + icon. */
export const TONE_CLASS: Record<Tone, string> = {
  success: 'bg-emerald-50 text-emerald-800',
  info: 'bg-primary-fixed text-primary',
  warning: 'bg-amber-50 text-amber-900',
  danger: 'bg-red-50 text-red-700',
  neutral: 'bg-muted text-on-surface-variant',
}

export type Chip = { tone: Tone; icon: string }

// ── Links ────────────────────────────────────────────────────────────────────

/** Only in-app Te Cuida detail paths: the portal never navigates where the JSON says. */
export function safeTeCuidaHref(href: string | null | undefined): string | null {
  if (typeof href !== 'string') return null
  if (!href.startsWith('/servicios/te-cuida/')) return null
  if (href.includes('..') || href.includes('//') || href.includes('\\')) return null
  return href
}

/** Signed landing payment URL: absolute `https://` (or `http://` on a loopback host in development). */
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]'])

/** https anywhere; plain http only on a loopback host (local development). */
function isSafeAbsolute(url: URL): boolean {
  if (!url.hostname) return false
  if (url.protocol === 'https:') return true
  return url.protocol === 'http:' && LOOPBACK.has(url.hostname)
}

export function safePayHref(href: string | null | undefined): string | null {
  if (typeof href !== 'string' || !/^https?:\/\//.test(href)) return null
  try {
    const url = new URL(href)
    return isSafeAbsolute(url) ? url.toString() : null
  } catch {
    return null
  }
}

/** ops-23: signing page of the core app (`/firmar/<token>`), or null for anything else. */
export function safeSignHref(href: string | null | undefined): string | null {
  if (typeof href !== 'string' || !/^https?:\/\//.test(href)) return null
  try {
    const url = new URL(href)
    return isSafeAbsolute(url) && /^\/firmar\/[A-Za-z0-9_-]{16,}$/.test(url.pathname) ? url.toString() : null
  } catch {
    return null
  }
}

/** Detail page path built in the portal (fallback when only ids are known). */
export function teCuidaDetailPath(administrationId: string, propertyId?: string | null): string {
  const base = `/servicios/te-cuida/${encodeURIComponent(administrationId)}`
  return propertyId ? `${base}?inmueble=${encodeURIComponent(propertyId)}` : base
}

// ── Dates and money ──────────────────────────────────────────────────────────

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]
const BOGOTA_OFFSET_MS = 5 * 60 * 60 * 1000

type YMD = { y: number; m: number; d: number }

/** Calendar parts of a `YYYY-MM-DD` (as is) or an ISO date-time (in Bogotá). */
export function bogotaParts(value: string | null | undefined): YMD | null {
  if (!value) return null
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (plain) {
    const y = Number(plain[1])
    const m = Number(plain[2])
    const d = Number(plain[3])
    if (m < 1 || m > 12 || d < 1 || d > 31) return null
    return { y, m, d }
  }
  const ms = Date.parse(value)
  if (Number.isNaN(ms)) return null
  const local = new Date(ms - BOGOTA_OFFSET_MS)
  return { y: local.getUTCFullYear(), m: local.getUTCMonth() + 1, d: local.getUTCDate() }
}

/** «25 nov 2026» (or «25 nov» with `withYear: false`). `null` when the value is not a date. */
export function formatFriendlyDate(
  value: string | null | undefined,
  { withYear = true }: { withYear?: boolean } = {},
): string | null {
  const parts = bogotaParts(value)
  if (!parts) return null
  const base = `${parts.d} ${MONTHS_SHORT[parts.m - 1] ?? ''}`
  return withYear ? `${base} ${parts.y}` : base
}

/** `2026-12` → «Diciembre 2026». */
export function formatPeriodMonth(period: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(period)
  if (!match) return period
  const month = MONTHS_LONG[Number(match[2]) - 1]
  if (!month) return period
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${match[1]}`
}

/** `2026-12` → «diciembre» (for copy like «Tu cuota de diciembre»). */
export function periodMonthName(period: string): string {
  const match = /^\d{4}-(\d{2})/.exec(period)
  return (match && MONTHS_LONG[Number(match[1]) - 1]) || period
}

/** Whole days from today (Bogotá) to a calendar date; negative when past. */
export function daysUntil(date: string | null | undefined, now: Date = new Date()): number | null {
  const target = bogotaParts(date)
  const today = bogotaParts(now.toISOString())
  if (!target || !today) return null
  const a = Date.UTC(target.y, target.m - 1, target.d)
  const b = Date.UTC(today.y, today.m - 1, today.d)
  return Math.round((a - b) / 86_400_000)
}

/** «$59.000 COP al mes», always from `monthlyFeeCop` (never a literal). */
export function monthlyFeeLabel(monthlyFeeCop: number): string {
  return `${formatCop(monthlyFeeCop)} al mes`
}

/** Brand promise under the price. */
export function monthlyFeePitch(monthlyFeeCop: number): string {
  return `Pagas ${formatCop(monthlyFeeCop)} al mes. Sin comisiones. Tú decides hasta cuándo.`
}

export function paymentDueDayLabel(day: number): string {
  if (!Number.isFinite(day) || day < 1) return 'Sin fecha definida'
  return `Hasta el día ${day} de cada mes`
}

export function adminFeeLabel(contract: OwnerTeCuidaDetail['contract']): string {
  if (contract.adminIncludedInRent) {
    return contract.adminFeeCop > 0 ? `Incluida en el canon (${formatCop(contract.adminFeeCop)})` : 'Incluida en el canon'
  }
  if (contract.adminFeeCop > 0) return `${formatCop(contract.adminFeeCop)} aparte del canon`
  return 'No aplica'
}

// ── Statuses ─────────────────────────────────────────────────────────────────

const ADMIN_CHIP: Record<OwnerTeCuidaStatus, Chip> = {
  activating: { tone: 'info', icon: 'hourglass_top' },
  active: { tone: 'success', icon: 'verified' },
  in_arrears: { tone: 'danger', icon: 'warning' },
  suspended: { tone: 'warning', icon: 'pause_circle' },
  renewal: { tone: 'warning', icon: 'autorenew' },
  ended: { tone: 'neutral', icon: 'block' },
}

export function adminStatusChip(status: OwnerTeCuidaStatus): Chip {
  return ADMIN_CHIP[status] ?? { tone: 'neutral', icon: 'info' }
}

const FEE_CHIP: Record<OwnerFeeStatus, Chip> = {
  upcoming: { tone: 'neutral', icon: 'schedule' },
  pending: { tone: 'warning', icon: 'payments' },
  paid: { tone: 'success', icon: 'check_circle' },
  overdue: { tone: 'danger', icon: 'error' },
  waived: { tone: 'info', icon: 'redeem' },
}

export function feeStatusChip(status: OwnerFeeStatus): Chip {
  return FEE_CHIP[status] ?? { tone: 'neutral', icon: 'info' }
}

const RENT_CHIP: Record<OwnerRentStatus, Chip> = {
  upcoming: { tone: 'neutral', icon: 'schedule' },
  reminded: { tone: 'info', icon: 'notifications_active' },
  in_review: { tone: 'info', icon: 'fact_check' },
  paid: { tone: 'success', icon: 'check_circle' },
  late: { tone: 'warning', icon: 'running_with_errors' },
  escalated: { tone: 'danger', icon: 'gavel' },
  covered_by_policy: { tone: 'success', icon: 'verified_user' },
  rejected_by_policy: { tone: 'danger', icon: 'cancel' },
}

export function rentStatusChip(status: OwnerRentStatus): Chip {
  return RENT_CHIP[status] ?? { tone: 'neutral', icon: 'info' }
}

const PROOF: Record<OwnerRentProof, { label: string; chip: Chip } | null> = {
  none: null,
  received: { label: 'Comprobante recibido', chip: { tone: 'info', icon: 'receipt' } },
  validated: { label: 'Comprobante validado', chip: { tone: 'success', icon: 'task_alt' } },
  rejected: { label: 'Comprobante no válido', chip: { tone: 'danger', icon: 'receipt_long' } },
}

export function proofBadge(proof: OwnerRentProof) {
  return PROOF[proof] ?? null
}

const REMINDER_LABEL: Record<OwnerRentReminderKind, string> = {
  'T-5': 'Recordatorio 5 días antes',
  D0: 'Recordatorio el día de pago',
  'D+1': 'Aviso por 1 día de atraso',
  'D+5': 'Aviso por 5 días de atraso',
  'D+10': 'Aviso por 10 días de atraso',
}

/** «Recordatorio 5 días antes · 25 nov». */
export function reminderLabel(reminder: { kind: OwnerRentReminderKind; sentAt: string }): string {
  const base = REMINDER_LABEL[reminder.kind] ?? 'Recordatorio'
  const when = formatFriendlyDate(reminder.sentAt, { withYear: false })
  return when ? `${base} · ${when}` : base
}

export function reminderTone(kind: OwnerRentReminderKind): Tone {
  return kind === 'T-5' || kind === 'D0' ? 'info' : 'warning'
}

const MILESTONE_CHIP: Record<OwnerMilestoneStatus, { label: string; chip: Chip }> = {
  pending: { label: 'Pendiente', chip: { tone: 'info', icon: 'event_upcoming' } },
  done: { label: 'Hecho', chip: { tone: 'success', icon: 'event_available' } },
  missed: { label: 'Vencido sin gestionar', chip: { tone: 'danger', icon: 'event_busy' } },
}

export function milestoneBadge(status: OwnerMilestoneStatus) {
  return MILESTONE_CHIP[status] ?? { label: status, chip: { tone: 'neutral', icon: 'event' } as Chip }
}

const MILESTONE_ICON: Record<OwnerTeCuidaMilestone['type'], string> = {
  policy_renewal: 'shield_with_house',
  ipc_adjustment: 'trending_up',
  contract_end: 'event_busy',
  voluntary_cancellation: 'logout',
}

export function milestoneIcon(type: OwnerTeCuidaMilestone['type']): string {
  return MILESTONE_ICON[type] ?? 'event'
}

/** Pending first (closest date first), then the rest by date. */
export function sortMilestones(milestones: readonly OwnerTeCuidaMilestone[]): OwnerTeCuidaMilestone[] {
  return [...milestones].sort((a, b) => {
    const pa = a.status === 'pending' ? 0 : 1
    const pb = b.status === 'pending' ? 0 : 1
    if (pa !== pb) return pa - pb
    return a.dueDate.localeCompare(b.dueDate)
  })
}

export function incidentKindLabel(kind: TeCuidaIncidentKind): string {
  return kind === 'damage_incident' ? 'Daño en el inmueble' : 'Solicitud del inquilino'
}

const INCIDENT_CHIP: Record<OwnerIncidentStatus, Chip> = {
  received: { tone: 'info', icon: 'inbox' },
  sura_scheduled: { tone: 'info', icon: 'event_available' },
  quoting: { tone: 'info', icon: 'request_quote' },
  awaiting_your_approval: { tone: 'warning', icon: 'approval' },
  approved: { tone: 'success', icon: 'thumb_up' },
  not_approved: { tone: 'neutral', icon: 'thumb_down' },
  in_progress: { tone: 'info', icon: 'construction' },
  resolved: { tone: 'success', icon: 'check_circle' },
  cancelled: { tone: 'neutral', icon: 'block' },
}

export function incidentChip(status: OwnerIncidentStatus, needsYourApproval: boolean): Chip {
  if (needsYourApproval) return { tone: 'warning', icon: 'approval' }
  return INCIDENT_CHIP[status] ?? { tone: 'info', icon: 'inbox' }
}

// ── Derived blocks ───────────────────────────────────────────────────────────

const PAYABLE: ReadonlySet<OwnerFeeStatus> = new Set(['pending', 'overdue'])

/** Oldest fee the owner can pay right now (open signed link). */
export function nextPayableFee(fees: readonly OwnerTeCuidaFee[]): OwnerTeCuidaFee | null {
  const payable = fees.filter((fee) => PAYABLE.has(fee.status) && safePayHref(fee.payHref))
  if (payable.length === 0) return null
  return [...payable].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null
}

/** One-line state of the owner fees, for the summary tile. */
export function feesSummary(fees: readonly OwnerTeCuidaFee[]): { value: string; hint: string; tone: Tone } {
  const overdue = fees.filter((fee) => fee.status === 'overdue')
  if (overdue.length > 0) {
    return {
      value: overdue.length === 1 ? '1 cuota vencida' : `${overdue.length} cuotas vencidas`,
      hint: 'Págala para no suspender el servicio',
      tone: 'danger',
    }
  }
  const pending = [...fees].filter((fee) => fee.status === 'pending').sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]
  if (pending) {
    return {
      value: formatCop(pending.amountCop),
      hint: `Vence el ${formatFriendlyDate(pending.dueDate) ?? pending.dueDate}`,
      tone: 'warning',
    }
  }
  const upcoming = [...fees].filter((fee) => fee.status === 'upcoming').sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]
  if (upcoming) {
    return {
      value: 'Al día',
      hint: `Próxima: ${formatFriendlyDate(upcoming.dueDate) ?? upcoming.dueDate}`,
      tone: 'success',
    }
  }
  if (fees.some((fee) => fee.status === 'paid' || fee.status === 'waived')) {
    return { value: 'Al día', hint: 'No debes cuotas', tone: 'success' }
  }
  return { value: 'Sin cuotas', hint: 'Aún no hay cuotas registradas', tone: 'neutral' }
}

/** Latest rent cycle (lists come newest first, but do not trust order). */
export function latestRent(rent: OwnerTeCuidaDetail['rent']) {
  if (rent.length === 0) return null
  return [...rent].sort((a, b) => b.periodMonth.localeCompare(a.periodMonth))[0] ?? null
}

export type TeCuidaAlert = {
  tone: Tone
  icon: string
  title: string
  body: string
  /** Fee to pay from the alert, when there is an open link. */
  fee: OwnerTeCuidaFee | null
}

/**
 * What the owner should know or do first. Priority: money you owe → tenant in arrears →
 * an incident waiting for you → activation in progress → ended.
 */
export function teCuidaAlert(detail: OwnerTeCuidaDetail): TeCuidaAlert | null {
  const { administration, fees, incidents } = detail
  const fee = nextPayableFee(fees)
  const feeMonth = fee ? periodMonthName(fee.periodMonth) : null
  if (administration.status === 'suspended') {
    return {
      tone: 'warning',
      icon: 'pause_circle',
      title: 'Tu administración está suspendida',
      body: fee
        ? `Paga tu cuota de ${feeMonth} (${formatCop(fee.amountCop)}) y la reactivamos.`
        : 'Falta el pago de tu cuota. Escríbele a tu asesor y te mandamos el link de pago.',
      fee,
    }
  }
  if (fee && fee.status === 'overdue') {
    return {
      tone: 'danger',
      icon: 'error',
      title: `Tu cuota de ${feeMonth} está vencida`,
      body: `Págala hoy (${formatCop(fee.amountCop)}) para que tu administración siga activa.`,
      fee,
    }
  }
  if (administration.status === 'activating') {
    return fee
      ? {
          tone: 'info',
          icon: 'rocket_launch',
          title: 'Paga tu primera cuota y arrancamos',
          body: `Con el pago de ${formatCop(fee.amountCop)} activamos tu administración. Vence el ${formatFriendlyDate(fee.dueDate) ?? fee.dueDate}.`,
          fee,
        }
      : {
          tone: 'info',
          icon: 'hourglass_top',
          title: 'Estamos preparando tu administración',
          body: 'Te avisamos por WhatsApp cuando quede activa. Mientras tanto, aquí ves cada paso.',
          fee: null,
        }
  }
  if (administration.status === 'in_arrears') {
    return {
      tone: 'danger',
      icon: 'warning',
      title: 'El inquilino está atrasado con el canon',
      body: 'Ya lo estamos gestionando y, si hace falta, activamos tu póliza. Abajo ves cada recordatorio que le enviamos.',
      fee,
    }
  }
  if (fee) {
    return {
      tone: 'warning',
      icon: 'payments',
      title: `Tu cuota de ${feeMonth} está lista para pagar`,
      body: `Son ${formatCop(fee.amountCop)} y vence el ${formatFriendlyDate(fee.dueDate) ?? fee.dueDate}.`,
      fee,
    }
  }
  if (incidents.some((incident) => incident.needsYourApproval)) {
    return {
      tone: 'warning',
      icon: 'approval',
      title: 'Hay un arreglo que espera tu aprobación',
      body: 'Tu asesor te escribe por WhatsApp con la cotización para que decidas.',
      fee: null,
    }
  }
  if (administration.status === 'renewal') {
    return {
      tone: 'warning',
      icon: 'autorenew',
      title: 'Tu contrato está por renovarse',
      body: 'Tu asesor te contacta para revisar la renovación. Tú decides si sigue igual o cambia.',
      fee: null,
    }
  }
  if (administration.status === 'ended') {
    return {
      tone: 'neutral',
      icon: 'history',
      title: 'Esta administración terminó',
      body: 'Aquí queda el historial de cuotas, canon y novedades para que lo consultes cuando quieras.',
      fee: null,
    }
  }
  return null
}
