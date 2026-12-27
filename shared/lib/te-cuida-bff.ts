import { isPortalId } from '@/shared/lib/portal-id'

/** Same text for «no existe», «no es tuya» and «id inválido»: never confirm what exists. */
export const TE_CUIDA_NOT_FOUND = 'No encontramos esta administración'

/** Core path for the owner Te Cuida detail, or `null` when an id is not a portal id. */
export function teCuidaDetailCorePath(propertyId: string, administrationId: string): string | null {
  if (!isPortalId(propertyId) || !isPortalId(administrationId)) return null
  return `/api/properties/${encodeURIComponent(propertyId)}/te-cuida/${encodeURIComponent(administrationId)}`
}

/**
 * The core answers 403 when the property is not yours and 404 when the administration
 * is not of that property/owner. The portal answers 404 to both (edge 11).
 */
export function hidesAsNotFound(status: number): boolean {
  return status === 403 || status === 404
}

/** ops-23: core path that issues a fresh signing link of the Te Cuida authorization. */
export function teCuidaSignLinkCorePath(propertyId: string, administrationId: string): string | null {
  const base = teCuidaDetailCorePath(propertyId, administrationId)
  return base ? `${base}/sign-link` : null
}
