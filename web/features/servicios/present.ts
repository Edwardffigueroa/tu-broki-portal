import type { OwnerProperty } from '@/shared/types/portal'
import { servicioDetailPath } from './track-id'
import type {
  OwnerServiceChild,
  OwnerServiceStatus,
  OwnerServiceTrack,
  OwnerStepStatus,
  OwnerTaskActor,
  OwnerTrackKind,
} from './types'

export function propertyShortLabel(p: OwnerProperty) {
  const name = p.name?.trim()
  if (name) return name.length > 22 ? `${name.slice(0, 20)}…` : name
  const addr = p.address.trim()
  return addr.length > 22 ? `${addr.slice(0, 20)}…` : addr
}

export function formatCoDate(iso: string | null | undefined) {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

type HasProtocol = {
  status?: OwnerServiceStatus
  statusDetail: string | null
  progressPercent?: number | null
  phase: { current: number; total: number; name: string | null } | null
}

export function trackProgress(item: HasProtocol): number | null {
  if (item.status === 'done') return 100
  if (item.status === 'active' && !item.phase) return 100
  if (item.progressPercent != null) return Math.max(0, Math.min(100, item.progressPercent))
  if (item.phase && item.phase.total > 0) {
    return Math.round((item.phase.current / item.phase.total) * 100)
  }
  return null
}

export function phaseCaption(item: HasProtocol): string | null {
  if (!item.phase) return item.statusDetail
  const name = item.phase.name ? ` · ${item.phase.name}` : ''
  return `Fase ${item.phase.current} de ${item.phase.total}${name}`
}

export function trackIcon(kind: OwnerTrackKind, title: string): { icon: string; tone: string } {
  if (kind === 'insurance_policy') {
    return { icon: 'shield_with_house', tone: 'bg-primary-fixed/70 text-primary' }
  }
  if (kind === 'te_cuida') {
    return { icon: 'manage_accounts', tone: 'bg-amber-50 text-amber-800' }
  }
  const lower = title.toLowerCase()
  if (lower.includes('publica') || lower.includes('portal')) {
    return { icon: 'campaign', tone: 'bg-primary-fixed text-primary' }
  }
  if (lower.includes('contrato')) {
    return { icon: 'description', tone: 'bg-secondary-fixed text-secondary' }
  }
  if (kind === 'package' || lower.includes('arrendar')) {
    return { icon: 'home_work', tone: 'bg-secondary-fixed text-secondary' }
  }
  return { icon: 'home_repair_service', tone: 'bg-primary-fixed text-primary' }
}

export function childIcon(kind: OwnerServiceChild['kind']): { icon: string; tone: string } {
  if (kind === 'insurance_policy') {
    return { icon: 'shield_with_house', tone: 'bg-primary-fixed/70 text-primary' }
  }
  return { icon: 'manage_accounts', tone: 'bg-amber-50 text-amber-800' }
}

export function statusTone(status: OwnerServiceStatus, attention: OwnerServiceTrack['attention']) {
  if (attention === 'destructive') return 'bg-red-50 text-red-700'
  if (attention === 'warning') return 'bg-amber-50 text-amber-800'
  if (status === 'done' || status === 'active') return 'bg-emerald-50 text-emerald-700'
  if (status === 'pending' || status === 'not_contracted') return 'bg-muted text-on-surface-variant'
  return 'bg-emerald-50 text-emerald-700'
}

export function stepDotClass(status: OwnerStepStatus) {
  if (status === 'done') return 'bg-primary text-white'
  if (status === 'current') return 'bg-primary-container text-white'
  return 'bg-[#e6e8ee] text-on-surface-variant'
}

export function actorLabel(actor: OwnerTaskActor) {
  if (actor === 'owner') return 'Te toca a ti'
  if (actor === 'partner') return 'Aliado'
  return 'Lo hace TuBroki'
}

export function isLiveTrack(track: OwnerServiceTrack) {
  return !track.isHistorical && (track.status === 'in_progress' || track.status === 'pending')
}

export function isCurrentTrack(track: OwnerServiceTrack) {
  return !track.isHistorical
}

export function servicioHref(track: OwnerServiceTrack) {
  return servicioDetailPath(track.id, track.propertyId)
}
