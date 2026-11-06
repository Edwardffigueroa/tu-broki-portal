'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '@/shared/lib/api-request'
import type { PortalUser } from '@/shared/types/portal'
import { queryKeys } from '@/web/use-queries/query-keys'

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      const res = await apiRequest<PortalUser>('/api/me')
      if (!res.success) throw new Error(res.error)
      return res.data
    },
  })
}

export function usePatchMe() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: { name: string; lasname: string; phone: string }) => {
      const res = await apiRequest<PortalUser>('/api/me', {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.me, data)
      qc.invalidateQueries({ queryKey: queryKeys.session })
    },
  })
}
