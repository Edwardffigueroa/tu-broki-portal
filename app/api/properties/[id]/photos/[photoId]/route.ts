import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { patchPhotoTitleSchema } from '@/shared/schemas/property'

type Params = { params: Promise<{ id: string; photoId: string }> }

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id, photoId } = await params
    const { accessToken } = await requirePortalUser()
    const json = await request.json()
    const parsed = patchPhotoTitleSchema.safeParse(json)
    if (!parsed.success) return jsonFail('Título inválido', 400)

    const res = await coreFetch(
      accessToken,
      `/api/properties/${encodeURIComponent(id)}/photos/${encodeURIComponent(photoId)}`,
      { method: 'PATCH', body: JSON.stringify(parsed.data) }
    )
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)
    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos guardar el título',
        res.status === 401 ? 401 : 400
      )
    }
    const data =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    return jsonOk(data)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos guardar el título', 502)
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id, photoId } = await params
    const { accessToken } = await requirePortalUser()
    const res = await coreFetch(
      accessToken,
      `/api/properties/${encodeURIComponent(id)}/photos/${encodeURIComponent(photoId)}`,
      { method: 'DELETE' }
    )
    const body = await parseCoreJson<{ success: boolean; error?: string }>(res)
    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos quitar la foto',
        res.status === 401 ? 401 : 400
      )
    }
    return jsonOk(null)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos quitar la foto', 502)
  }
}
