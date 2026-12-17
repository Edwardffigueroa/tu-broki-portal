import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'

export async function PATCH(request: Request, { params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params
  return proxyCorePassthrough(
    request,
    `/api/me/services/${encodeURIComponent(caseId)}/property`,
    'No pudimos vincular el inmueble'
  )
}
