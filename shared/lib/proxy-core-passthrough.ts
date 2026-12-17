import 'server-only'
import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'

/**
 * BFF → core proxy that keeps the core's error codes (e.g.
 * SERVICE_ALREADY_ACTIVE_ON_PROPERTY) so the UI can explain them. Used by the
 * self-service checkout (portal-contratacion-autogestionada).
 */
export async function proxyCorePassthrough(
  request: Request,
  corePath: string,
  fallbackError: string,
  bodyOverride?: string
) {
  try {
    const { accessToken } = await requirePortalUser()
    const method = request.method
    const body =
      method === 'GET' || method === 'HEAD'
        ? undefined
        : bodyOverride !== undefined
          ? bodyOverride
          : (await request.text()) || undefined
    const res = await coreFetch(accessToken, corePath, { method, body })
    const parsed = (await parseCoreJson<{ success?: boolean; data?: unknown; error?: unknown }>(res)) as {
      success?: boolean
      data?: unknown
      error?: unknown
    }
    if (res.ok && parsed?.success) return jsonOk(parsed.data, res.status)
    if (res.status === 401) return jsonFail('No autenticado', 401)
    const code = typeof parsed?.error === 'string' ? parsed.error : fallbackError
    const status = res.status >= 400 && res.status < 500 ? res.status : res.status === 503 ? 503 : 502
    return jsonFail(code, status)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail(fallbackError, 502)
  }
}
