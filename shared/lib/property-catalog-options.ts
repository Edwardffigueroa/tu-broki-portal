/** Keep in sync with tu-broki-app `property-catalog-options.ts` (PROPERTY_TYPES). */

export type CatalogOption = { value: string; label: string }

export const PROPERTY_TYPES: CatalogOption[] = [
  { value: 'apartamento', label: 'Apartamento' },
  { value: 'apartaestudio', label: 'Apartaestudio' },
  { value: 'habitacion', label: 'Habitación' },
  { value: 'casa', label: 'Casa' },
  { value: 'local', label: 'Local' },
  { value: 'bodega', label: 'Bodega' },
  { value: 'lote', label: 'Lote' },
  { value: 'oficina', label: 'Oficina' },
  { value: 'consultorio', label: 'Consultorio' },
  { value: 'otro', label: 'Otro' },
]

export const PROPERTY_TYPE_VALUES = PROPERTY_TYPES.map((o) => o.value) as [
  string,
  ...string[],
]

/** Legacy portal labels (Title Case) and unknown values → catalog `value`. */
const LEGACY_LABEL_TO_VALUE: Record<string, string> = {
  apartamento: 'apartamento',
  casa: 'casa',
  bodega: 'bodega',
  lote: 'lote',
  finca: 'otro',
  parqueadero: 'otro',
  otro: 'otro',
}

export function catalogLabel(
  options: CatalogOption[],
  value: string | null | undefined
): string | null {
  if (value == null || String(value).trim() === '') return null
  const key = String(value)
  return options.find((o) => o.value === key)?.label ?? null
}

export function normalizePropertyType(value: string | null | undefined): string {
  if (value == null) return ''
  const trimmed = String(value).trim()
  if (!trimmed) return ''

  if (PROPERTY_TYPES.some((o) => o.value === trimmed)) return trimmed

  const lower = trimmed.toLowerCase()
  if (PROPERTY_TYPES.some((o) => o.value === lower)) return lower

  const byLabel = PROPERTY_TYPES.find(
    (o) => o.label.localeCompare(trimmed, 'es', { sensitivity: 'accent' }) === 0
  )
  if (byLabel) return byLabel.value

  if (lower in LEGACY_LABEL_TO_VALUE) return LEGACY_LABEL_TO_VALUE[lower]!

  return lower
}

export function propertyTypeLabel(value: string | null | undefined): string {
  const normalized = normalizePropertyType(value)
  if (!normalized) return '—'
  return catalogLabel(PROPERTY_TYPES, normalized) ?? trimmedDisplay(value)
}

function trimmedDisplay(value: string | null | undefined): string {
  const s = value == null ? '' : String(value).trim()
  return s || '—'
}

/** Catalog options plus the current value when it is not in the catalog (legacy DB values). */
export function propertyTypeOptionsForSelect(current: string | null | undefined): CatalogOption[] {
  const normalized = normalizePropertyType(current)
  if (!normalized || PROPERTY_TYPES.some((o) => o.value === normalized)) {
    return PROPERTY_TYPES
  }
  return [...PROPERTY_TYPES, { value: normalized, label: propertyTypeLabel(normalized) }]
}
