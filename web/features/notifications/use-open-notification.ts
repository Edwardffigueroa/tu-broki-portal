'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { PortalNotification } from '@/shared/schemas/notifications'
import { brokiChat } from '@/web/features/chat/broki-chat'
import { isBrokiChatEnabled } from '@/web/features/chat/broki-chat-config'
import { hasChatParam, resolveNotificationHref } from '@/web/features/chat/chat-url'
import { useMarkNotificationRead } from '@/web/use-queries/hooks/use-notifications'

const OPEN_WAIT_MS = 4_000

/**
 * Shared by the bell and the realtime toast: mark read → navigate → open Broki.
 * When `href` carries `chat=1`, `DaptaBrokiWidget` opens the chat after the
 * navigation, so it is not opened twice here.
 */
export function useOpenNotification() {
  const router = useRouter()
  const { mutate: markRead } = useMarkNotificationRead()

  return useCallback(
    (notification: PortalNotification | null) => {
      const chatEnabled = isBrokiChatEnabled()
      if (notification && !notification.readAt) markRead(notification.id)
      const href = notification
        ? resolveNotificationHref(notification.href, window.location.origin, chatEnabled)
        : null
      if (href) router.push(href)
      if (chatEnabled && !(href && hasChatParam(href))) {
        void brokiChat.open({ waitMs: OPEN_WAIT_MS })
      }
    },
    [markRead, router]
  )
}
