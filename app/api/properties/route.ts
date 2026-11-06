import { requirePortalUser, PortalAuthError, filterOwnerProperties } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { createPropertySchema } from '@/shared/schemas/property'
import { parseOwnerProperty, parseOwnerPropertyList } from '@/shared/lib/owner-property-mapper'

export async function GET() {
  try {
    const { accessToken, user } = await requirePortalUser()
    const res = await coreFetch(
      accessToken,
      `/api/properties?userId=${encodeURIComponent(user.id)}`
    )
    const body = await parseCoreJson<{ success: boolean; data?: unknown[]; error?: string }>(res)

    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos cargar tus inmuebles',
        res.status === 401 ? 401 : 502
      )
    }

    const raw =
      typeof body === 'object' && body !== null && 'data' in body && Array.isArray(body.data)
        ? body.data
        : Array.isArray(body)
          ? body
          : []

    const list = parseOwnerPropertyList(filterOwnerProperties(raw as { status?: string; businessLine?: string }[]))
    return jsonOk(list)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos cargar tus inmuebles', 502)
  }
}

export async function POST(request: Request) {
  try {
    const { accessToken, user } = await requirePortalUser()
    const json = await request.json()
    const parsed = createPropertySchema.safeParse(json)
    if (!parsed.success) {
      return jsonFail('Revisa la dirección y la ciudad', 400)
    }

    const payload = {
      userId: user.id,
      name: parsed.data.address.trim().slice(0, 120),
      businessLine: 'Arriendos',
      status: 'pending',
      ...parsed.data,
    }

    const res = await coreFetch(accessToken, '/api/properties', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)

    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos crear el inmueble',
        res.status === 401 ? 401 : 400
      )
    }

    const raw =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    const property = parseOwnerProperty(raw)
    if (!property) {
      return jsonFail('Respuesta inesperada del servidor', 502)
    }
    return jsonOk(property, 201)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos crear el inmueble', 502)
  }
}
