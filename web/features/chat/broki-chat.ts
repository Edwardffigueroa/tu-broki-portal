'use client'

import { portalToast } from '@/shared/lib/toast'
import { isBrokiChatEnabled } from '@/web/features/chat/broki-chat-config'

/**
 * Thin adapter over the Dapta floating widget (`widget-v2.dapta.ai/agent.min.js`).
 * Verified against the bundle: the script defines `window.setConversationParams`
 * and `window.toggleDaptaWidgetChat` as soon as it runs, then fetches the agent
 * config and injects `#chatbot` (panel, `.dapta-chatbot--open` when open) into
 * `document.body`. The toggle throws until `#chatbot` exists, and it closes an
 * open panel, so we only call it while the panel is mounted and closed.
 * Every assumption about the widget's globals, DOM and storage lives here.
 *
 * Identity (undocumented Dapta internals, re-check when the bundle changes):
 * each message POSTs `{message, channel: "widget", external_id}` where
 * `external_id` is `localStorage.chatbot_user_id`, read on every send and set
 * to a random UUID only when missing. The active conversation is cached in
 * `localStorage["<agentId>_conversation_id"]`; the widget reloads its history
 * from Dapta at boot and appends every send to it. We put the TuBroki user id in
 * `chatbot_user_id` before the script runs so Broki automations can look the
 * customer up, and drop the cached conversation whenever the identity changes.
 * `setConversationParams` only stores params in `window.conversation_params`;
 * nothing is sent to Dapta, so it is not relied on.
 */

export type BrokiChatParams = {
  user_id?: string | null
  user_name?: string | null
  user_email?: string | null
  case_id?: string | null
  order_id?: string | null
}

export type BrokiOpenResult = 'opened' | 'already-open' | 'unavailable' | 'disabled'

type DaptaWindow = {
  setConversationParams?: (params: Record<string, string>) => void
  toggleDaptaWidgetChat?: () => void
  conversation_params?: Record<string, string>
}

const PANEL_ID = 'chatbot'
const PANEL_OPEN_CLASS = 'dapta-chatbot--open'
const OPEN_RETRY_MS = 250

const USER_ID_KEY = 'chatbot_user_id'
const conversationKey = (agentId: string) => `${agentId}_conversation_id`
/** Nodes the bundle injects: panel, floating buttons and its runtime styles. */
const WIDGET_NODE_SELECTORS = [`#${PANEL_ID}`, '.dapta-fab-container', '#dapta-widget-dynamic-styles']

/** `id` of the next/script element, used to know whether the bundle was injected. */
export const DAPTA_SCRIPT_ELEMENT_ID = 'dapta-broki-widget'

let lastParams: Record<string, string> = {}
/**
 * The script runs once per document (next/script dedupes by src), so once it is
 * injected, a different identity or a torn-down widget needs a full page load.
 */
let bootIdentity: string | null = null
let tornDown = false
let pendingTeardown: number | null = null

function daptaWindow(): DaptaWindow | null {
  return typeof window === 'undefined' ? null : (window as unknown as DaptaWindow)
}

function compact(params: BrokiChatParams): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string' && value.trim()) out[key] = value.trim()
  }
  return out
}

function applyParams(params: Record<string, string>): boolean {
  const fn = daptaWindow()?.setConversationParams
  if (typeof fn !== 'function') return false
  try {
    fn(params)
    return true
  } catch {
    return false
  }
}

function tryOpenNow(): 'opened' | 'already-open' | null {
  const toggle = daptaWindow()?.toggleDaptaWidgetChat
  const panel = document.getElementById(PANEL_ID)
  if (typeof toggle !== 'function' || !panel) return null
  if (panel.classList.contains(PANEL_OPEN_CLASS)) return 'already-open'
  try {
    toggle()
  } catch {
    return null
  }
  return panel.classList.contains(PANEL_OPEN_CLASS) ? 'opened' : null
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/**
 * Hands context to the widget; returns whether the widget accepted it.
 * The current bundle only stores it in `window.conversation_params` and does
 * not send it with messages, so the agent does not see it yet.
 */
function setContext(params: BrokiChatParams): boolean {
  lastParams = compact(params)
  return applyParams(lastParams)
}

/**
 * Opens the panel. `waitMs` covers the gap between the script `load` event and
 * the widget mounting `#chatbot` (it fetches the agent config first).
 */
async function open({ waitMs = 0 }: { waitMs?: number } = {}): Promise<BrokiOpenResult> {
  if (typeof window === 'undefined' || !isBrokiChatEnabled()) return 'disabled'
  applyParams(lastParams)
  const deadline = Date.now() + waitMs
  for (;;) {
    const result = tryOpenNow()
    if (result) return result
    if (Date.now() >= deadline) break
    await wait(OPEN_RETRY_MS)
  }
  portalToast.message('Abre el chat de Broki abajo a la derecha')
  return 'unavailable'
}

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function scriptInjected(): boolean {
  if (typeof document === 'undefined') return false
  return (
    document.getElementById(DAPTA_SCRIPT_ELEMENT_ID) !== null ||
    typeof daptaWindow()?.toggleDaptaWidgetChat === 'function'
  )
}

/**
 * Makes `userId` the widget's `external_id`. Must run before the bundle
 * executes. A different stored id (random UUID from an earlier anonymous visit,
 * or another account on this browser) is overwritten and its cached
 * conversation dropped so the new identity starts a fresh chat.
 */
function prepareIdentity(userId: string, agentId: string): boolean {
  const store = storage()
  if (!store) return false
  try {
    if (store.getItem(USER_ID_KEY) !== userId) {
      store.removeItem(conversationKey(agentId))
      store.setItem(USER_ID_KEY, userId)
    }
  } catch {
    return false
  }
  if (!scriptInjected()) bootIdentity = userId
  return true
}

/** Removes the widget DOM, its identity keys and the params we handed it. */
function teardown(agentId: string): void {
  pendingTeardown = null
  if (scriptInjected()) tornDown = true
  for (const selector of WIDGET_NODE_SELECTORS) {
    document.querySelectorAll(selector).forEach((node) => node.remove())
  }
  try {
    storage()?.removeItem(USER_ID_KEY)
    storage()?.removeItem(conversationKey(agentId))
  } catch {
    // Storage blocked: nothing persisted to clear.
  }
  lastParams = {}
  const win = daptaWindow()
  if (win && win.conversation_params) win.conversation_params = {}
}

/**
 * Binds the widget to the signed-in owner; call before the script is rendered
 * and run the returned cleanup when the owner leaves (logout or user change).
 * Teardown is deferred one tick so an immediate re-bind (React Strict Mode
 * remount) cancels it instead of killing a live widget.
 */
function bindIdentity(userId: string, agentId: string): () => void {
  const id = userId.trim()
  if (!id || typeof window === 'undefined') return () => {}
  if (pendingTeardown !== null) {
    window.clearTimeout(pendingTeardown)
    pendingTeardown = null
  }
  if (tornDown || (bootIdentity !== null && bootIdentity !== id && scriptInjected())) {
    teardown(agentId)
    prepareIdentity(id, agentId)
    window.location.reload()
    return () => {}
  }
  prepareIdentity(id, agentId)
  return () => {
    pendingTeardown = window.setTimeout(() => teardown(agentId), 0)
  }
}

export const brokiChat = { setContext, open, bindIdentity }
