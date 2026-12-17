import { safeNextPath } from '@/shared/lib/safe-next-path'

export const SERVICIO_TRACK_KINDS = ['order', 'addon', 'admin'] as const
export type ServicioTrackKind = (typeof SERVICIO_TRACK_KINDS)[number]

export function isServicioTrackKind(value: string): value is ServicioTrackKind {
  return (SERVICIO_TRACK_KINDS as readonly string[]).includes(value)
}

/**
 * `/servicios/{kind}:{id}` (and `%3A`) → `/servicios/{kind}/{id}`.
 * The colon form is what Ops/WhatsApp used; Next.js cannot keep it as one stable segment.
 */
export function canonicalServicioPathname(pathname: string): string | null {
  let decoded = pathname
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    // keep the raw path
  }
  const match = decoded.match(/^\/servicios\/(order|addon|admin):(.+)$/)
  const kind = match?.[1]
  const rawId = match?.[2]?.split('/')[0] ?? ''
  if (!kind || !isServicioTrackKind(kind) || !rawId || rawId.includes('..')) return null
  let id = rawId
  try {
    id = decodeURIComponent(rawId)
  } catch {
    id = rawId
  }
  if (!id || id.includes('/') || id.includes('..')) return null
  return `/servicios/${kind}/${encodeURIComponent(id)}`
}

/** Rewrites only the pathname of an in-app path+search when it is a colon track URL. */
export function withCanonicalServicioPath(pathAndSearch: string): string {
  const url = new URL(pathAndSearch, 'https://portal.local')
  const canonical = canonicalServicioPathname(url.pathname)
  if (!canonical) return `${url.pathname}${url.search}`
  return `${canonical}${url.search}`
}

export function canonicalSafeNextPath(raw: string | null | undefined): string | null {
  const safe = safeNextPath(raw)
  if (!safe) return null
  return withCanonicalServicioPath(safe)
}
