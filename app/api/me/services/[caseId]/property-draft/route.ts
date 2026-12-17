import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'
import { jsonFail } from '@/shared/lib/api-response'
import { propertyDraftSchema } from '@/shared/schemas/property'

export async function POST(request: Request, { params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params
  let json: unknown
  try {
    json = await request.json()
  } catch {
    return jsonFail('Revisa la dirección y el complemento (apto, torre, interior).', 400)
  }
  const parsed = propertyDraftSchema.safeParse(json)
  if (!parsed.success) {
    return jsonFail('Revisa la dirección y el complemento (apto, torre, interior).', 400)
  }
  return proxyCorePassthrough(
    request,
    `/api/me/services/${encodeURIComponent(caseId)}/property-draft`,
    'No pudimos guardar el borrador',
    JSON.stringify(parsed.data)
  )
}
