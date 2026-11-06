import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { updatePropertySchema } from '@/shared/schemas/property'
import { mapCorePropertyError, parseOwnerProperty } from '@/shared/lib/owner-property-mapper'

type Params = { params: Promise<{ id: string }> }

function shouldMaskAs404(status: number, body: unknown, property: ReturnType<typeof parseOwnerProperty>) {
  if (status === 403) return true
  if (!property) return true
  if (property.businessLine !== 'Arriendos') return true
  if (status === 404) return true
  void body
  return false
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    const { accessToken } = await requirePortalUser()
    const res = await coreFetch(accessToken, `/api/properties/${encodeURIComponent(id)}`)
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)
    const raw =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    const property = parseOwnerProperty(raw)

    if (shouldMaskAs404(res.status, body, property)) {
      return jsonFail('No encontramos ese inmueble', 404)
    }
    if (!res.ok || !property) {
      return jsonFail(mapCorePropertyError(res.status, body), res.status === 401 ? 401 : 502)
    }
    return jsonOk(property)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No encontramos ese inmueble', 404)
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const { accessToken } = await requirePortalUser()
    const json = await request.json()
    const parsed = updatePropertySchema.safeParse(json)
    if (!parsed.success) {
      return jsonFail('Revisa los datos del inmueble', 400)
    }

    const res = await coreFetch(accessToken, `/api/properties/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(parsed.data),
    })
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)
    const raw =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    const property = parseOwnerProperty(raw)

    if (shouldMaskAs404(res.status, body, property)) {
      return jsonFail('No encontramos ese inmueble', 404)
    }
    if (!res.ok || !property) {
      return jsonFail(mapCorePropertyError(res.status, body), res.status === 401 ? 401 : 400)
    }
    return jsonOk(property)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos guardar', 502)
  }
}
