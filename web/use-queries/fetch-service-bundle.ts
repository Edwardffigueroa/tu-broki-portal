import { apiRequest } from '@/shared/lib/api-request'
import type { OwnerProperty } from '@/shared/types/portal'
import { queryKeys } from '@/web/use-queries/query-keys'

export type ServiceBundle = {
  property: OwnerProperty
  seguros: unknown
  casos: unknown
}

export function serviceBundleQueryKey(propertyId: string) {
  return [...queryKeys.insurance(propertyId), 'bundle'] as const
}

/** Canonical bundle shape for Servicios + hub badge (same TanStack key). */
export async function fetchServiceBundle(property: OwnerProperty): Promise<ServiceBundle> {
  const [segurosRes, casosRes] = await Promise.all([
    apiRequest<unknown>(`/api/properties/${property.id}/seguros`),
    apiRequest<unknown>(`/api/properties/${property.id}/casos`),
  ])
  return {
    property,
    seguros: segurosRes.success ? segurosRes.data : [],
    casos: casosRes.success ? casosRes.data : [],
  }
}
