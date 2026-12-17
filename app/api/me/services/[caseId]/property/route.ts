import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'
import { jsonFail } from '@/shared/lib/api-response'
import { linkServicePropertySchema } from '@/shared/schemas/property'

export async function PATCH(request: Request, { params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params
  let json: unknown
  try {
    json = await request.json()
  } catch {
    return jsonFail('Revisa el inmueble', 400)
  }
  const parsed = linkServicePropertySchema.safeParse(json)
  if (!parsed.success) return jsonFail('Revisa el inmueble', 400)
  return proxyCorePassthrough(
    request,
    `/api/me/services/${encodeURIComponent(caseId)}/property`,
    'No pudimos vincular el inmueble',
    JSON.stringify(parsed.data)
  )
}
