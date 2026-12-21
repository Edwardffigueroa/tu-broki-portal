export const DAPTA_WIDGET_SCRIPT_URL = 'https://widget-v2.dapta.ai/agent.min.js'

/** Dapta agent ids are UUIDs; anything else would smuggle extra query params into the src. */
const AGENT_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export type DaptaWidgetConfig = {
  scriptSrc: string
  agentId: string
}

/** Official embed: `<script src="https://widget-v2.dapta.ai/agent.min.js?agentId=<id>">`. */
export function buildDaptaWidgetConfig(
  enabled: string | undefined,
  rawAgentId: string | undefined
): DaptaWidgetConfig | null {
  if (enabled !== 'true') return null
  const agentId = rawAgentId?.trim()
  if (!agentId || !AGENT_ID_PATTERN.test(agentId)) return null
  const url = new URL(DAPTA_WIDGET_SCRIPT_URL)
  if (url.protocol !== 'https:') return null
  url.searchParams.set('agentId', agentId)
  return { scriptSrc: url.toString(), agentId }
}

/**
 * `NEXT_PUBLIC_*` vars are inlined at build time, so each one must be read
 * with its literal name (no dynamic `process.env[key]`).
 */
export function getDaptaWidgetConfig(): DaptaWidgetConfig | null {
  return buildDaptaWidgetConfig(
    process.env.NEXT_PUBLIC_DAPTA_WIDGET_ENABLED,
    process.env.NEXT_PUBLIC_DAPTA_AGENT_ID
  )
}

export function isBrokiChatEnabled(): boolean {
  return getDaptaWidgetConfig() !== null
}
