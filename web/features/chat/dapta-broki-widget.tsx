'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMe } from '@/web/use-queries/hooks/use-me'
import { brokiChat, DAPTA_SCRIPT_ELEMENT_ID } from '@/web/features/chat/broki-chat'
import { getDaptaWidgetConfig, type DaptaWidgetConfig } from '@/web/features/chat/broki-chat-config'
import { chatContextFromUrl, withoutChatParam } from '@/web/features/chat/chat-url'

/** Time we give the widget to fetch its config and mount `#chatbot` after the script loads. */
const OPEN_WAIT_MS = 4_000

/** Mounted once in the authenticated shell. Renders nothing when the flag is off. */
export function DaptaBrokiWidget() {
  const config = getDaptaWidgetConfig()
  if (!config) return null
  return <DaptaBrokiWidgetLoaded config={config} />
}

function DaptaBrokiWidgetLoaded({ config }: { config: DaptaWidgetConfig }) {
  const [ready, setReady] = useState(false)
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { data: me } = useMe()
  const { wantsChat, caseId, orderId } = chatContextFromUrl(pathname, searchParams)
  const search = searchParams.toString()
  const handledUrl = useRef<string | null>(null)

  const userName = me ? [me.name, me.lasname].filter(Boolean).join(' ') : null
  const userId = me?.id?.trim() || null
  const { agentId } = config

  // Layout effect: runs before next/script's passive effect injects the bundle,
  // so the widget boots with the owner's id as its external_id.
  useLayoutEffect(() => {
    if (!userId) return
    return brokiChat.bindIdentity(userId, agentId)
  }, [userId, agentId])

  useEffect(() => {
    if (!ready) return
    brokiChat.setContext({
      user_id: me?.id,
      user_name: userName,
      user_email: me?.email,
      case_id: caseId,
      order_id: orderId,
    })
  }, [ready, me?.id, me?.email, userName, caseId, orderId])

  useEffect(() => {
    if (!wantsChat) {
      handledUrl.current = null
      return
    }
    if (!ready) return
    const key = `${pathname}?${search}`
    if (handledUrl.current === key) return
    handledUrl.current = key
    void brokiChat.open({ waitMs: OPEN_WAIT_MS })
    router.replace(withoutChatParam(pathname, new URLSearchParams(search)), { scroll: false })
  }, [ready, wantsChat, pathname, search, router])

  if (!userId) return null

  return (
    <Script
      id={DAPTA_SCRIPT_ELEMENT_ID}
      src={config.scriptSrc}
      strategy="afterInteractive"
      onReady={() => setReady(true)}
    />
  )
}
