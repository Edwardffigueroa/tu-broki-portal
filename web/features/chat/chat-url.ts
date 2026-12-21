/** Pure URL helpers for the Broki chat deep link (`?chat=1&caseId=`). */
import { safeNextPath } from '@/shared/lib/safe-next-path'

export const CHAT_PARAM = 'chat'
export const CASE_PARAM = 'caseId'

type ParamsLike = Pick<URLSearchParams, 'get' | 'toString'>

export type ChatUrlContext = {
  wantsChat: boolean
  caseId: string | null
  orderId: string | null
}

const ORDER_PATH = /^\/servicios\/order\/([^/?#]+)/

function orderIdFromPath(pathname: string): string | null {
  const raw = ORDER_PATH.exec(pathname)?.[1]
  if (!raw) return null
  try {
    return decodeURIComponent(raw)
  } catch {
    return null
  }
}

export function chatContextFromUrl(pathname: string, params: ParamsLike): ChatUrlContext {
  return {
    wantsChat: params.get(CHAT_PARAM) === '1',
    caseId: params.get(CASE_PARAM)?.trim() || null,
    orderId: orderIdFromPath(pathname),
  }
}

export function hasChatParam(href: string): boolean {
  const q = href.indexOf('?')
  if (q === -1) return false
  return new URLSearchParams(href.slice(q + 1).split('#')[0]).get(CHAT_PARAM) === '1'
}

/** Same path, minus `chat=1` (other params such as `caseId` stay). */
export function withoutChatParam(pathname: string, params: ParamsLike): string {
  const next = new URLSearchParams(params.toString())
  next.delete(CHAT_PARAM)
  const qs = next.toString()
  return qs ? `${pathname}?${qs}` : pathname
}

/**
 * Turns a notification `href` into an in-app path. Absolute URLs are only
 * accepted when they point to this portal's origin; with the chat disabled
 * the `chat=1` flag is dropped so it does not linger in the URL.
 */
export function resolveNotificationHref(
  href: string | null,
  origin: string,
  chatEnabled: boolean
): string | null {
  if (!href) return null
  let path: string | null
  if (/^https?:\/\//i.test(href)) {
    try {
      const url = new URL(href)
      path = url.origin === origin ? `${url.pathname}${url.search}` : null
    } catch {
      path = null
    }
  } else {
    path = safeNextPath(href)
  }
  if (!path || chatEnabled || !hasChatParam(path)) return path
  const q = path.indexOf('?')
  return withoutChatParam(path.slice(0, q), new URLSearchParams(path.slice(q + 1)))
}
