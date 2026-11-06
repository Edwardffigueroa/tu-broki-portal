'use client'

import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '@/shared/lib/api-request'
import type { PortalSession } from '@/shared/types/portal'
import { queryKeys } from '@/web/use-queries/query-keys'

export function usePortalSession() {
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: async () => {
      const res = await apiRequest<PortalSession>('/api/auth/session')
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    retry: false,
  })
}
