import type { CatalogSectionSlug } from './catalog-sections'
import { servicioHref } from './present'
import { servicioDetailPath } from './track-id'
import type {
  OwnerServiceChild,
  OwnerServiceStatus,
  OwnerServiceTrack,
} from './types'

/** Fila ya resuelta por el hook (track + etiqueta del inmueble). */
export type SectionSourceRow = { track: OwnerServiceTrack; label: string }

/** Lo que se lista dentro de una sección: un servicio contratado (o una pieza de un paquete). */
export type SectionEntry = {
  key: string
  /** Track real, o uno sintetizado desde un hijo del paquete (póliza / Te Cuida). */
  track: OwnerServiceTrack
  label: string
  /** Título del paquete cuando el servicio viene dentro de uno. */
  parentTitle: string | null
  href: string
}

const OWNED_STATUSES: ReadonlySet<OwnerServiceStatus> = new Set(['active', 'in_progress', 'done'])

/** "Contratado" de verdad: excluye "lo estás pensando" y "no lo contrataste". */
export function isOwnedStatus(status: OwnerServiceStatus) {
  return OWNED_STATUSES.has(status)
}

export function normalizeText(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

const KEYWORDS: Record<CatalogSectionSlug, RegExp> = {
  publicaciones: /publica|portal/,
  'estudio-inquilinos': /inquilino|antecedente|validacion|estudi/,
  contratos: /contrato/,
  proteccion: /poliza|asegur/,
  administracion: /administraci|te cuida/,
  'gestion-completa': /todo para (arrendar|vender|comprar)/,
}

function serviceMatchesSection(track: OwnerServiceTrack, slug: CatalogSectionSlug) {
  if (track.kind === 'te_cuida') return slug === 'administracion'
  if (track.kind === 'insurance_policy') return slug === 'proteccion'
  if (track.kind === 'package') return slug === 'gestion-completa'
  return KEYWORDS[slug].test(normalizeText(track.title))
}

/** Un hijo del paquete (póliza / Te Cuida) con forma de track para reutilizar la card. */
export function childAsTrack(child: OwnerServiceChild, parent: OwnerServiceTrack): OwnerServiceTrack {
  return {
    id: child.id,
    propertyId: parent.propertyId,
    kind: child.kind,
    title: child.title,
    payerLabel: child.payerLabel,
    status: child.status,
    statusLabel: child.statusLabel,
    statusDetail: child.statusDetail,
    attention: child.attention,
    progressPercent: child.progressPercent,
    phase: child.phase,
    lastMilestone: child.lastMilestone,
    startedAt: parent.startedAt,
    closedAt: null,
    isHistorical: parent.isHistorical,
    children: [],
    steps: child.steps,
    currentTasks: [],
    currentServiceTitle: null,
    ...(child.teCuida ? { teCuida: child.teCuida } : {}),
  }
}

/**
 * Qué se lista en una sección.
 * - Un servicio suelto puede caer en varias secciones si su título coincide con más de una.
 * - Un paquete aparece en Gestión completa; en Protección (póliza) y Administración (Te Cuida) solo
 *   aparecen sus hijos realmente contratados.
 */
export function sectionEntries(
  rows: readonly SectionSourceRow[],
  slug: CatalogSectionSlug,
): SectionEntry[] {
  const entries: SectionEntry[] = []
  for (const { track, label } of rows) {
    const href = servicioHref(track)
    if (track.kind === 'package' && (slug === 'administracion' || slug === 'proteccion')) {
      const childKind = slug === 'proteccion' ? 'insurance_policy' : 'te_cuida'
      for (const child of track.children) {
        if (child.kind !== childKind || !isOwnedStatus(child.status)) continue
        entries.push({
          key: `${track.id}:${child.id}`,
          track: childAsTrack(child, track),
          label,
          parentTitle: track.title,
          // Te Cuida abre su propio paso a paso (el detalle resuelve hijos de paquete);
          // la póliza hija sigue abriendo el paquete.
          href: child.kind === 'te_cuida' ? servicioDetailPath(child.id, track.propertyId) : href,
        })
      }
      continue
    }
    if (serviceMatchesSection(track, slug)) {
      entries.push({ key: track.id, track, label, parentTitle: null, href })
    }
  }
  return entries
}

/** Cuántos servicios realmente contratados (no "pendiente" ni "no contratado") hay en una sección. */
export function ownedSectionCount(
  rows: readonly SectionSourceRow[],
  slug: CatalogSectionSlug,
): number {
  return sectionEntries(rows, slug).filter((entry) => isOwnedStatus(entry.track.status)).length
}

/**
 * Total para "Servicios contratados": la suma de las secciones, sin contar dos veces
 * un servicio que aparece en más de una. La póliza o Te Cuida dentro de Gestión
 * completa sí suman aparte, porque son servicios propios.
 */
export function ownedTotalCount(rows: readonly SectionSourceRow[]): number {
  const keys = new Set<string>()
  for (const slug of Object.keys(KEYWORDS) as CatalogSectionSlug[]) {
    for (const entry of sectionEntries(rows, slug)) if (isOwnedStatus(entry.track.status)) keys.add(entry.key)
  }
  return keys.size
}

/** Slugs de las secciones donde aparece un servicio. Solo lo usan las pruebas; la UI usa `sectionEntries`. */
export function trackSectionSlugs(track: OwnerServiceTrack): CatalogSectionSlug[] {
  const slugs = (Object.keys(KEYWORDS) as CatalogSectionSlug[]).filter(
    (slug) => sectionEntries([{ track, label: '' }], slug).length > 0,
  )
  return slugs
}

const OFFER_MATCHERS: Record<string, (track: OwnerServiceTrack) => boolean> = {
  'cat-todo-arrendar': (t) => /todo para arrendar/.test(normalizeText(t.title)),
  'cat-administracion': (t) => t.kind === 'te_cuida',
  'cat-asegurar-canon': (t) => t.kind === 'insurance_policy',
  'cat-publica-gratis': (t) => /gratis/.test(normalizeText(t.title)),
  'cat-publicacion': (t) => {
    const title = normalizeText(t.title)
    return /publicaci|portales/.test(title) && !/gratis/.test(title)
  },
}

export type OwnedOfferProperty = { propertyId: string; label: string }

/**
 * Ofertas no repetibles que el propietario ya tiene, por inmueble.
 * Estudiar inquilino y Contrato se compran varias veces, por eso no figuran aquí.
 */
export function ownedOffers(entries: readonly SectionEntry[]): Map<string, OwnedOfferProperty[]> {
  const owned = new Map<string, OwnedOfferProperty[]>()
  for (const entry of entries) {
    if (!isOwnedStatus(entry.track.status) || entry.track.isHistorical) continue
    for (const [offerId, matches] of Object.entries(OFFER_MATCHERS)) {
      if (!matches(entry.track)) continue
      const list = owned.get(offerId) ?? []
      if (!list.some((item) => item.propertyId === entry.track.propertyId)) {
        list.push({ propertyId: entry.track.propertyId, label: entry.label })
      }
      owned.set(offerId, list)
    }
  }
  return owned
}
