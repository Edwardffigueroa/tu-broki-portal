import { isServicioTrackKind } from '@/shared/lib/canonical-servicio-path'

/** Decode `%3A` / `%253A` so `order:id` from Ops still matches the track. */
export function decodeUriRepeated(value: string, times = 3): string {
  let current = value
  for (let i = 0; i < times; i += 1) {
    try {
      const next = decodeURIComponent(current)
      if (next === current) break
      current = next
    } catch {
      break
    }
  }
  return current
}

export function resolveServicioTrackId(raw: string | undefined | null): string {
  const value = decodeUriRepeated((raw ?? '').trim())
  if (value.toLowerCase().startsWith('order%3a')) return `order:${value.slice('order%3a'.length)}`
  return value
}

export function sameTrackId(a: string, b: string): boolean {
  return resolveServicioTrackId(a) === resolveServicioTrackId(b)
}

export function orderIdFromTrackId(trackId: string): string | null {
  const id = resolveServicioTrackId(trackId)
  if (!id.startsWith('order:')) return null
  const orderId = id.slice('order:'.length)
  return orderId || null
}

export function trackMatchesId(trackId: string, candidateId: string): boolean {
  if (sameTrackId(trackId, candidateId)) return true
  const orderId = orderIdFromTrackId(candidateId)
  if (!orderId) return false
  return sameTrackId(trackId, `order:${orderId}`)
}

function slashTrackPath(trackId: string): string | null {
  const id = resolveServicioTrackId(trackId)
  const colon = id.indexOf(':')
  if (colon <= 0) return null
  const kind = id.slice(0, colon)
  const rest = id.slice(colon + 1)
  if (!isServicioTrackKind(kind) || !rest) return null
  return `/servicios/${kind}/${encodeURIComponent(rest)}`
}

/**
 * Path without `:` in the segment. Browsers encode `order:id` as `order%3Aid`
 * and Next.js App Router keeps refetching that URL.
 */
export function servicioDetailPath(trackId: string, propertyId?: string | null): string {
  const id = resolveServicioTrackId(trackId)
  const base = slashTrackPath(id) ?? `/servicios/${encodeURIComponent(id)}`
  if (!propertyId || propertyId === 'all') return base
  return `${base}?inmueble=${encodeURIComponent(propertyId)}`
}
