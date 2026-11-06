import { requirePortalAccessToken } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { PortalAuthError } from '@/shared/lib/portal-auth'

export async function POST() {
  try {
    const accessToken = await requirePortalAccessToken()
    const res = await coreFetch(accessToken, '/api/auth/ensure-user', {
      method: 'POST',
      body: JSON.stringify({}),
    })
    const body = await parseCoreJson<{ success: boolean; data?: Record<string, unknown>; error?: string }>(res)

    if (!res.ok) {
      const err =
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos sincronizar tu cuenta'
      return jsonFail(err, res.status === 401 ? 401 : 502)
    }

    const data =
      typeof body === 'object' && body !== null && 'data' in body && body.data
        ? body.data
        : body

    const trimmed = {
      id: String((data as { id?: string }).id ?? ''),
      email: String((data as { email?: string }).email ?? ''),
      name: (data as { name?: string | null }).name ?? null,
      lasname: (data as { lasname?: string | null }).lasname ?? null,
      phone: (data as { phone?: string | null }).phone ?? null,
      role: (data as { role?: string }).role,
    }

    return jsonOk(trimmed)
  } catch (e) {
    if (e instanceof PortalAuthError) {
      return jsonFail(e.message, e.status)
    }
    return jsonFail('No pudimos sincronizar tu cuenta', 502)
  }
}
