'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createSupabaseBrowserClient } from '@/shared/lib/supabase/browser'
import {
  PORTAL_REALTIME_EVENT,
  portalOwnerTopic,
  type PortalRealtimePayload,
} from '@/shared/realtime/portal-channel'
import type { PortalNotification } from '@/shared/schemas/notifications'
import { fetchNotifications } from '@/web/use-queries/fetch-notifications'
import { queryKeys } from '@/web/use-queries/query-keys'

function notificationIdOf(payload: unknown): string | null {
  if (typeof payload !== 'object' || payload === null) return null
  const id = (payload as Partial<PortalRealtimePayload>).notificationId
  return typeof id === 'string' ? id : null
}

/**
 * Listens to the owner's private channel `portal:<auth uid>`, refreshes the
 * bell and shows a toast whose "Abrir" runs `onOpen`. Returns whether the
 * channel is live; when it is not, `useNotifications` keeps polling.
 */
export function usePortalRealtime(onOpen: (notification: PortalNotification | null) => void): boolean {
  const queryClient = useQueryClient()
  const [connected, setConnected] = useState(false)

  const handleBroadcast = useEffectEvent(async (payload: unknown) => {
    const id = notificationIdOf(payload)
    let notification: PortalNotification | null = null
    try {
      const page = await queryClient.fetchQuery({
        queryKey: queryKeys.notifications,
        queryFn: () => fetchNotifications(),
        staleTime: 0,
      })
      notification = page.items.find((item) => item.id === id) ?? null
    } catch {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
    }
    toast('Broki te escribió', {
      description: notification?.body ?? notification?.title ?? 'Tienes un mensaje sobre tu caso.',
      duration: 10_000,
      action: { label: 'Abrir', onClick: () => onOpen(notification) },
    })
  })

  useEffect(() => {
    let cancelled = false
    let cleanup: (() => void) | undefined

    async function start() {
      try {
        const supabase = createSupabaseBrowserClient()
        const { data } = await supabase.auth.getSession()
        const session = data.session
        if (!session || cancelled) return
        await supabase.realtime.setAuth(session.access_token)
        if (cancelled) return
        const channel = supabase
          .channel(portalOwnerTopic(session.user.id), { config: { private: true } })
          .on('broadcast', { event: PORTAL_REALTIME_EVENT }, (msg) => {
            void handleBroadcast(msg.payload)
          })
          .subscribe((status) => {
            if (!cancelled) setConnected(status === 'SUBSCRIBED')
          })
        cleanup = () => {
          void supabase.removeChannel(channel)
        }
      } catch (e: unknown) {
        console.warn('[usePortalRealtime] SUBSCRIBE_FAILED', e instanceof Error ? e.message : e)
      }
    }

    void start()
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [])

  return connected
}
