import 'server-only'
import { requirePortalAccessToken, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonFromCore } from '@/shared/lib/api-response'

/**
 * Lightweight BFF → core proxy: only needs the Supabase session token (no
 * `/api/auth/me` round-trip). The core resolves the owner from the Bearer.
 */
export async function proxyCoreWithToken(
  corePath: string,
  init: RequestInit,
  fallbackError: string
) {
  try {
    const accessToken = await requirePortalAccessToken()
    const res = await coreFetch(accessToken, corePath, init)
    const parsed = await parseCoreJson(res)
    return jsonFromCore(res, parsed, fallbackError)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail(fallbackError, 502)
  }
}
