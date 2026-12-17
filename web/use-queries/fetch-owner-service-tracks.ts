import { apiRequest } from '@/shared/lib/api-request'
import type { OwnerProperty } from '@/shared/types/portal'
import { asArray, text } from '@/web/features/inmuebles/components/list-state'
import type { OwnerServiceTrack, OwnerServiceTracksView } from '@/web/features/servicios/types'
import { fetchServiceBundle } from '@/web/use-queries/fetch-service-bundle'
import { queryKeys } from '@/web/use-queries/query-keys'

export type LegacyServiceCard = {
  id: string
  propertyId: string
  propertyLabel: string
  title: string
  subtitle: string
  icon: string
  iconTone: string
  statusLabel: string
  statusTone: string
  progress?: number
  phaseLabel?: string
  footer?: string
  href: string
}

export type OwnerPropertyServices = {
  property: OwnerProperty
  tracks: OwnerServiceTrack[]
  legacyCards: LegacyServiceCard[]
}

export function ownerServiceTracksQueryKey(propertyId: string) {
  return queryKeys.ownerTracks(propertyId)
}

function isTrack(value: unknown): value is OwnerServiceTrack {
  if (!value || typeof value !== 'object') return false
  const row = value as Record<string, unknown>
  return typeof row.id === 'string' && typeof row.title === 'string' && typeof row.status === 'string'
}

function mapInsurance(raw: unknown, property: OwnerProperty, propertyLabel: string): LegacyServiceCard[] {
  return asArray(raw).map((item, i) => {
    const status = text(item.phase ?? item.status, 'En proceso').toLowerCase()
    const active = status.includes('activ') || status.includes('aprob') || status.includes('emit')
    const progress = active ? 100 : status.includes('pend') ? 35 : 60
    return {
      id: `ins-${text(item.id, String(i))}`,
      propertyId: property.id,
      propertyLabel,
      title: text(item.provider ?? item.phase, 'Póliza de arriendo SURA'),
      subtitle: `${text(item.provider, 'SURA')} · ${propertyLabel}`,
      icon: 'shield_with_house',
      iconTone: 'bg-primary-fixed/70 text-primary',
      statusLabel: active ? 'Activo' : text(item.phase ?? item.status, 'En curso'),
      statusTone: active ? 'bg-primary-fixed text-[#3323cc]' : 'bg-amber-50 text-amber-700',
      progress: active ? undefined : progress,
      phaseLabel: active ? undefined : text(item.phase, 'Solicitud'),
      footer: active
        ? `Cobertura activa · #${text(item.id, '—').slice(0, 8)}`
        : 'Tu asesor te acompaña en la emisión',
      href: `/mis-inmuebles/${property.id}?seccion=seguros`,
    }
  })
}

function mapCasos(raw: unknown, property: OwnerProperty, propertyLabel: string): LegacyServiceCard[] {
  return asArray(raw).map((item, i) => {
    const status = text(item.status, 'en_curso').toLowerCase()
    const done = status.includes('done') || status.includes('cerr') || status.includes('complet')
    const progress = done ? 100 : status.includes('pend') ? 25 : 55
    const title = text(item.title ?? item.itemName ?? item.type, 'Servicio en curso')
    return {
      id: `svc-${text(item.id, String(i))}`,
      propertyId: property.id,
      propertyLabel,
      title,
      subtitle: `${text(item.itemName ?? item.type, 'Operación')} · ${propertyLabel}`,
      icon: title.toLowerCase().includes('contr') ? 'description' : 'home_repair_service',
      iconTone: 'bg-primary-fixed text-primary',
      statusLabel: done ? 'Listo' : `${progress}%`,
      statusTone: 'bg-emerald-50 text-emerald-700',
      progress: done ? undefined : progress,
      phaseLabel: done ? undefined : text(item.status, 'En curso'),
      footer: 'En seguimiento con TuBroki',
      href: `/mis-inmuebles/${property.id}`,
    }
  })
}

export async function fetchOwnerPropertyServices(
  property: OwnerProperty,
): Promise<OwnerPropertyServices> {
  const res = await apiRequest<OwnerServiceTracksView>(
    `/api/properties/${property.id}/owner-service-tracks`,
  )
  if (res.success && Array.isArray(res.data?.tracks)) {
    return {
      property,
      tracks: res.data.tracks.filter(isTrack).map((track) => ({
        ...track,
        children: Array.isArray(track.children)
          ? track.children.map((child) => ({
              ...child,
              steps: Array.isArray(child.steps) ? child.steps : [],
              progressPercent: child.progressPercent ?? null,
              phase: child.phase ?? null,
            }))
          : [],
        steps: Array.isArray(track.steps) ? track.steps : [],
        currentTasks: Array.isArray(track.currentTasks) ? track.currentTasks : [],
      })),
      legacyCards: [],
    }
  }

  const bundle = await fetchServiceBundle(property)
  const label = property.name?.trim() || property.address
  return {
    property,
    tracks: [],
    legacyCards: [
      ...mapInsurance(bundle.seguros, property, label),
      ...mapCasos(bundle.casos, property, label),
    ],
  }
}

/** Services in progress. Unpaid purchases (`track.payment`) are not services yet. */
export function currentTrackCount(bundle: OwnerPropertyServices) {
  return (
    bundle.tracks.filter((track) => !track.isHistorical && !track.payment).length +
    bundle.legacyCards.length
  )
}

/** Unpaid purchases of this property (pending, declined or refunded). */
export function pendingPaymentCount(bundle: OwnerPropertyServices) {
  return bundle.tracks.filter((track) => Boolean(track.payment) && track.payment?.status !== 'refunded').length
}
