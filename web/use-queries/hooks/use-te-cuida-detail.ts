'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchTeCuidaDetail } from '@/web/use-queries/fetch-te-cuida-detail'
import { queryKeys } from '@/web/use-queries/query-keys'

/** Thrown for `kind: 'error'` so React Query retries it and exposes `refetch`. */
export class TeCuidaDetailError extends Error {}

/**
 * ops-21: owner detail of a Te Cuida administration. `data` is the detail or `null`
 * (not found / not yours); network and server errors land in `error`.
 */
export function useTeCuidaDetail(propertyId: string | null, adminId: string | null) {
  return useQuery({
    queryKey: queryKeys.teCuidaDetail(propertyId ?? '', adminId ?? ''),
    queryFn: async () => {
      const result = await fetchTeCuidaDetail(propertyId ?? '', adminId ?? '')
      if (result.kind === 'error') throw new TeCuidaDetailError(result.message)
      return result.kind === 'ok' ? result.data : null
    },
    enabled: Boolean(propertyId && adminId),
    staleTime: 30_000,
    retry: (count, error) => error instanceof TeCuidaDetailError && count < 2,
  })
}
