import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { mapCorePropertyError, parseOwnerProperty } from '@/shared/lib/owner-property-mapper'

type Params = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    const { accessToken } = await requirePortalUser()

    const res = await coreFetch(accessToken, `/api/properties/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'active' }),
    })
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)
    const raw =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    const property = parseOwnerProperty(raw)

    if (res.status === 403) {
      return jsonFail('No encontramos ese inmueble', 404)
    }
    if (!res.ok || !property) {
      return jsonFail(mapCorePropertyError(res.status, body), res.status === 401 ? 401 : res.status === 409 ? 409 : 400)
    }
    return jsonOk(property)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos publicar', 502)
  }
}
