import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'

type Params = { params: Promise<{ id: string; slotId: string }> }

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id, slotId } = await params
    const { accessToken } = await requirePortalUser()
    const res = await coreFetch(
      accessToken,
      `/api/properties/${encodeURIComponent(id)}/availability-slots/${encodeURIComponent(slotId)}`,
      { method: 'DELETE' }
    )
    const body = await parseCoreJson<{ success: boolean; error?: string }>(res)
    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos quitar el horario',
        res.status === 401 ? 401 : 400
      )
    }
    return jsonOk(null)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos quitar el horario', 502)
  }
}
