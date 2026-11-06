'use client'

import { useQueries } from '@tanstack/react-query'
import { asArray } from '@/web/features/inmuebles/components/list-state'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import {
  fetchServiceBundle,
  serviceBundleQueryKey,
  type ServiceBundle,
} from '@/web/use-queries/fetch-service-bundle'

/**
 * Same key + shape as ServiciosPage — count via `select`, never cache a bare number.
 */
export function useOwnerServiceCount() {
  const { data: properties } = useProperties()
  const items = properties ?? []

  const queries = useQueries({
    queries: items.map((p) => ({
      queryKey: serviceBundleQueryKey(p.id),
      queryFn: () => fetchServiceBundle(p),
      select: (bundle: ServiceBundle) =>
        asArray(bundle.seguros).length + asArray(bundle.casos).length,
      enabled: items.length > 0,
      staleTime: 30_000,
    })),
  })

  const count = queries.reduce((sum, q) => sum + (q.data ?? 0), 0)
  const isLoading = items.length > 0 && queries.some((q) => q.isLoading)

  return { count, isLoading }
}
