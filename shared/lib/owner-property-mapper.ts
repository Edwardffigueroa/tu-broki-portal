import { ownerPropertySchema, type OwnerProperty } from '@/shared/types/portal'
import { filterOwnerProperties } from '@/shared/lib/portal-auth'
import { normalizePropertyType } from '@/shared/lib/property-catalog-options'

export function parseOwnerProperty(raw: unknown): OwnerProperty | null {
  const parsed = ownerPropertySchema.safeParse(raw)
  if (!parsed.success) return null
  const propertyType = normalizePropertyType(parsed.data.propertyType) || parsed.data.propertyType
  return { ...parsed.data, propertyType }
}

export function parseOwnerPropertyList(raw: unknown): OwnerProperty[] {
  if (!Array.isArray(raw)) return []
  const filtered = filterOwnerProperties(raw as { status?: string; businessLine?: string }[])
  const out: OwnerProperty[] = []
  for (const item of filtered) {
    const p = parseOwnerProperty(item)
    if (p) out.push(p)
  }
  return out
}

export function mapCorePropertyError(status: number, body: unknown): string {
  if (status === 409) {
    const err =
      typeof body === 'object' && body !== null && 'error' in body
        ? String((body as { error: unknown }).error)
        : ''
    if (/publicad/i.test(err) || err === 'ALREADY_PUBLISHED' || err.length === 0) {
      return 'Ya está publicado'
    }
    return 'Este inmueble no se puede publicar desde aquí'
  }
  if (status === 404) return 'No encontramos ese inmueble'
  return 'No pudimos guardar. Revisa tu conexión e inténtalo otra vez.'
}
