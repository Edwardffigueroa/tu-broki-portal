'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { PortalNotificationsPage } from '@/shared/schemas/notifications'
import { fetchNotifications, markNotificationRead } from '@/web/use-queries/fetch-notifications'
import { queryKeys } from '@/web/use-queries/query-keys'

/** Realtime is the fast path; this poll covers a missing RLS policy or a dropped socket. */
export const NOTIFICATIONS_POLL_MS = 30_000

export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => fetchNotifications(),
    staleTime: 15_000,
    refetchInterval: NOTIFICATIONS_POLL_MS,
    refetchOnWindowFocus: true,
  })
}

export function markReadInPage(
  page: PortalNotificationsPage,
  id: string,
  readAt: string
): PortalNotificationsPage {
  let changed = false
  const items = page.items.map((item) => {
    if (item.id !== id || item.readAt) return item
    changed = true
    return { ...item, readAt }
  })
  if (!changed) return page
  return { items, unreadCount: Math.max(0, page.unreadCount - 1) }
}

export function useMarkNotificationRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: queryKeys.notifications })
      const previous = qc.getQueryData<PortalNotificationsPage>(queryKeys.notifications)
      if (previous) {
        qc.setQueryData(queryKeys.notifications, markReadInPage(previous, id, new Date().toISOString()))
      }
      return { previous }
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.notifications, ctx.previous)
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.notifications })
    },
  })
}
