import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { reorderPhotosSchema } from '@/shared/schemas/property'

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const { accessToken } = await requirePortalUser()
    const json = await request.json()
    const parsed = reorderPhotosSchema.safeParse(json)
    if (!parsed.success) return jsonFail('Orden inválido', 400)

    const res = await coreFetch(
      accessToken,
      `/api/properties/${encodeURIComponent(id)}/photos/reorder`,
      { method: 'PUT', body: JSON.stringify(parsed.data) }
    )
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)
    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos reordenar',
        res.status === 401 ? 401 : 400
      )
    }
    const data =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    return jsonOk(data)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos reordenar', 502)
  }
}
