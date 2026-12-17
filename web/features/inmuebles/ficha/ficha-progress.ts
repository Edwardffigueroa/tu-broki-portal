import type { OwnerProperty, PropertyFichaProgress } from '@/shared/types/portal'

type BlockInput = {
  address?: string | null
  propertyType?: string | null
  officialId?: string | null
  ctl?: string | null
  rentalPrice?: number | null
  showingPersonName?: string | null
  visitSchedule?: Record<string, string[]> | null
  propertyRegime?: string | null
  accessType?: string | null
  depositConditions?: string | null
}

/** Same 6 blocks as core `computePropertyFichaProgress` / Ops. */
const FALLBACK_BLOCKS: Array<{ id: string; label: string }> = [
  { id: 'photos', label: 'Fotos' },
  { id: 'ctl', label: 'Certificado de tradición' },
  { id: 'specs', label: 'Ficha y canon' },
  { id: 'visit_hours', label: 'Horarios de visita' },
  { id: 'owner_id', label: 'Datos del propietario' },
  { id: 'ph_rules', label: 'Reglamento PH' },
]

export function fichaProgressCopy(progress: PropertyFichaProgress | null | undefined): {
  line: string
  missing: string | null
  percent: number
} {
  const blocks = progress?.blocks ?? []
  if (blocks.length === 0) {
    return { line: 'Sigue cuando quieras: nada se pierde.', missing: null, percent: 0 }
  }
  const ready = blocks.filter((block) => block.ready).length
  const missingCount = blocks.length - ready
  return {
    line:
      missingCount > 0
        ? `Llevas ${ready} de ${blocks.length} bloques. Sigue cuando quieras: nada se pierde.`
        : `Llevas ${ready} de ${blocks.length} bloques de la ficha.`,
    missing: missingCount > 0 ? `Faltan ${missingCount} datos.` : null,
    percent: progress?.percent ?? Math.round((ready / blocks.length) * 100),
  }
}

function hasVisitSlot(schedule: Record<string, string[]> | null | undefined): boolean {
  if (!schedule) return false
  return Object.values(schedule).some((slots) => slots.length > 0)
}

/** Shown when the service payload has no `propertyProgress` yet. */
export function fallbackFichaProgress(
  property: BlockInput | null | undefined,
  photoCount = 0,
  hasCtlDoc = false
): PropertyFichaProgress {
  const ctlCode = Boolean(property?.ctl || property?.officialId)
  const ctlReady = Boolean(ctlCode && hasCtlDoc)
  const specs = Boolean(property?.address && property?.propertyType && (property.rentalPrice ?? 0) > 0)
  const visits = hasVisitSlot(property?.visitSchedule)
  const ph = Boolean(property?.propertyRegime || property?.accessType || property?.depositConditions)
  const readyById: Record<string, { ready: boolean; hint: string | null }> = {
    photos: {
      ready: photoCount > 0,
      hint: photoCount > 0 ? null : 'Sube al menos una foto real del inmueble.',
    },
    ctl: {
      ready: ctlReady,
      hint: ctlReady ? null : 'Registra el código CTL y sube el PDF del certificado.',
    },
    specs: {
      ready: specs,
      hint: specs ? null : 'Completa dirección, tipo de inmueble y canon.',
    },
    visit_hours: {
      ready: visits,
      hint: visits ? null : 'Agrega al menos un bloque de horario de visita.',
    },
    owner_id: {
      ready: false,
      hint: 'Confirma cédula y teléfono del propietario.',
    },
    ph_rules: {
      ready: ph,
      hint: ph ? null : 'Registra régimen PH, portería o condiciones de depósito.',
    },
  }
  const blocks = FALLBACK_BLOCKS.map((block) => {
    const state = readyById[block.id] ?? { ready: false, hint: null }
    return { id: block.id, label: block.label, ready: state.ready, missingHint: state.hint }
  })
  const ready = blocks.filter((block) => block.ready).length
  return { percent: Math.round((ready / blocks.length) * 100), blocks }
}

export function progressForProperty(
  property: OwnerProperty | null,
  photoCount = 0,
  hasCtlDoc = false
): PropertyFichaProgress {
  if (property?.progress?.blocks?.length) return property.progress
  return fallbackFichaProgress(property, photoCount, hasCtlDoc)
}

export type FichaReviewNotice = { id: string; tone: 'warning' | 'info' | 'success'; text: string }

/**
 * ops-18: what the agent did with each block. Corrections first, so the owner
 * sees what to fix; then blocks under review. Confirmed blocks are summed up.
 */
export function fichaReviewNotices(progress: PropertyFichaProgress | null | undefined): FichaReviewNotice[] {
  const blocks = progress?.blocks ?? []
  const fixes = blocks
    .filter((b) => b.review?.state === 'needs_changes')
    .map((b) => ({
      id: b.id,
      tone: 'warning' as const,
      text: `Tu agente te pidió un ajuste en ${b.label.toLowerCase()}${b.review?.reason ? `: ${b.review.reason}` : ''}.`,
    }))
  const inReview = blocks.filter((b) => b.review?.state === 'submitted')
  const confirmed = blocks.filter((b) => b.review?.state === 'confirmed').length
  const out: FichaReviewNotice[] = [...fixes]
  if (inReview.length > 0) {
    out.push({
      id: 'in-review',
      tone: 'info',
      text: `Tu agente está revisando: ${inReview.map((b) => b.label.toLowerCase()).join(', ')}.`,
    })
  }
  if (confirmed > 0) {
    out.push({ id: 'confirmed', tone: 'success', text: `Tu agente ya confirmó ${confirmed} de ${blocks.length} bloques.` })
  }
  return out
}
