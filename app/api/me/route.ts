import { z } from 'zod'
import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { patchMeSchema } from '@/shared/schemas/me'

export async function GET() {
  try {
    const { user } = await requirePortalUser()
    return jsonOk({
      id: user.id,
      email: user.email,
      name: user.name,
      lasname: user.lasname,
      phone: user.phone,
      documentType: user.documentType ?? null,
      documentNumber: user.documentNumber ?? null,
    })
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos cargar tu perfil', 502)
  }
}

export async function PATCH(request: Request) {
  try {
    const { accessToken } = await requirePortalUser()
    const json = await request.json()
    const parsed = patchMeSchema.safeParse(json)
    if (!parsed.success) {
      return jsonFail('Revisa nombre, apellido y celular', 400)
    }

    const res = await coreFetch(accessToken, '/api/users/me', {
      method: 'PATCH',
      body: JSON.stringify(parsed.data),
    })
    const body = await parseCoreJson<{ success: boolean; data?: Record<string, unknown>; error?: string }>(res)

    if (res.status === 404 || res.status === 405) {
      return jsonFail(
        'El servidor aún no permite guardar el perfil desde el portal. Inténtalo más tarde.',
        502
      )
    }

    if (!res.ok) {
      const err =
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos guardar'
      return jsonFail(err, res.status === 401 ? 401 : 400)
    }

    const data =
      typeof body === 'object' && body !== null && 'data' in body && body.data ? body.data : body

    return jsonOk({
      id: String((data as { id?: string }).id ?? ''),
      email: String((data as { email?: string }).email ?? ''),
      name: (data as { name?: string | null }).name ?? null,
      lasname: (data as { lasname?: string | null }).lasname ?? null,
      phone: (data as { phone?: string | null }).phone ?? null,
      documentType: (data as { documentType?: string | null }).documentType ?? null,
      documentNumber: (data as { documentNumber?: string | null }).documentNumber ?? null,
    })
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    if (e instanceof z.ZodError) return jsonFail('Datos inválidos', 400)
    return jsonFail('No pudimos guardar', 502)
  }
}
