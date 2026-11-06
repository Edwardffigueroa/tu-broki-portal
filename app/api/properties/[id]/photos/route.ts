import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp'])

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    const { accessToken } = await requirePortalUser()
    const res = await coreFetch(accessToken, `/api/properties/${encodeURIComponent(id)}/photos`)
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)

    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos cargar las fotos',
        res.status === 401 ? 401 : 502
      )
    }
    const data =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    return jsonOk(data)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos cargar las fotos', 502)
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const { accessToken } = await requirePortalUser()
    const form = await request.formData()
    const file = form.get('file')
    if (!(file instanceof File)) {
      return jsonFail('Elige una imagen', 400)
    }
    if (file.size > MAX_BYTES) {
      return jsonFail('La imagen pesa más de 5 MB. Elige otra más liviana.', 400)
    }
    if (!ALLOWED.has(file.type)) {
      return jsonFail('Solo aceptamos JPG, PNG o WebP.', 400)
    }

    const outbound = new FormData()
    outbound.append('file', file)
    const title = form.get('title')
    if (typeof title === 'string' && title.trim()) {
      outbound.append('title', title.trim())
    }

    const res = await coreFetch(accessToken, `/api/properties/${encodeURIComponent(id)}/photos`, {
      method: 'POST',
      body: outbound,
    })
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)

    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos subir la foto',
        res.status === 401 ? 401 : 400
      )
    }
    const data =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    return jsonOk(data, 201)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos subir la foto', 502)
  }
}
