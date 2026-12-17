export const FICHA_STEPS = [
  { id: 'tipo', label: 'Tipo', title: '¿Qué vas a arrendar?', subtitle: 'Elige el tipo. Luego afinamos ubicación y detalles.' },
  { id: 'ubicacion', label: 'Ubicación', title: '¿Dónde queda?', subtitle: 'Dirección, complemento (apto, torre, interior) y ciudad.' },
  { id: 'detalles', label: 'Detalles', title: 'Cuéntanos el inmueble', subtitle: 'Régimen, áreas y lo que lo hace fácil de mostrar.' },
  { id: 'fotos', label: 'Fotos', title: 'Sube tus fotos', subtitle: 'Con una foto ya se ve el inmueble. Los documentos pueden ir después.' },
  { id: 'financieros', label: 'Financieros', title: 'Canon y condiciones', subtitle: 'El canon, la administración y desde cuándo está disponible.' },
  { id: 'propietario', label: 'Propietario', title: 'Visitas y contacto', subtitle: 'Quién muestra el inmueble y en qué horarios.' },
] as const

export type FichaStepId = (typeof FICHA_STEPS)[number]['id']

const LEGACY_SECTION: Record<string, FichaStepId> = {
  datos: 'detalles',
  recursos: 'fotos',
  agendamientos: 'propietario',
}

export function isFichaStep(value: string | null | undefined): value is FichaStepId {
  return FICHA_STEPS.some((step) => step.id === value)
}

/** Clicking a step always lands on that step. Earlier steps are not required. */
export function stepAfterClick(target: FichaStepId): FichaStepId {
  return target
}

export function resolveFichaStep(paso: string | null, seccion: string | null): FichaStepId {
  if (isFichaStep(paso)) return paso
  if (seccion && seccion in LEGACY_SECTION) return LEGACY_SECTION[seccion]!
  return 'tipo'
}

export function fichaStepIndex(step: FichaStepId): number {
  return FICHA_STEPS.findIndex((item) => item.id === step)
}

export function nextFichaStep(step: FichaStepId): FichaStepId | null {
  return FICHA_STEPS[fichaStepIndex(step) + 1]?.id ?? null
}

export function prevFichaStep(step: FichaStepId): FichaStepId | null {
  return FICHA_STEPS[fichaStepIndex(step) - 1]?.id ?? null
}

/** First server persist happens when leaving Ubicación with Siguiente. */
export function shouldPersistOnNext(step: FichaStepId, hasProperty: boolean): boolean {
  return !hasProperty && step === 'ubicacion'
}

export function fichaStepMeta(step: FichaStepId) {
  return FICHA_STEPS[fichaStepIndex(step)]!
}

export function fichaPath(input: {
  propertyId?: string | null
  paso: FichaStepId
  caseId?: string | null
  volver?: string | null
  replace?: boolean
}): string {
  const base = input.propertyId ? `/mis-inmuebles/${input.propertyId}` : '/mis-inmuebles/nuevo'
  const params = new URLSearchParams()
  params.set('paso', input.paso)
  if (input.caseId) params.set('caseId', input.caseId)
  if (input.volver) params.set('volver', input.volver)
  if (input.replace) params.set('replace', '1')
  return `${base}?${params.toString()}`
}

type SearchReader = { get: (name: string) => string | null }

/** Compare parsed ficha keys, not serialized query strings (`+` vs `%20`). */
export function fichaLocationMatches(
  here: { pathname: string; searchParams: SearchReader },
  dest: {
    propertyId?: string | null
    paso: FichaStepId
    caseId?: string | null
    volver?: string | null
    replace?: boolean
  },
): boolean {
  const expectedPath = dest.propertyId ? `/mis-inmuebles/${dest.propertyId}` : '/mis-inmuebles/nuevo'
  if (here.pathname !== expectedPath) return false
  if (here.searchParams.get('seccion')) return false
  if (here.searchParams.get('paso') !== dest.paso) return false
  if ((here.searchParams.get('caseId') ?? '') !== (dest.caseId ?? '')) return false
  if ((here.searchParams.get('volver') ?? '') !== (dest.volver ?? '')) return false
  if ((here.searchParams.get('replace') === '1') !== Boolean(dest.replace)) return false
  return true
}
