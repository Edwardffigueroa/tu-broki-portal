import { jsonFail } from '@/shared/lib/api-response'
import { proxyCorePath } from '@/shared/lib/proxy-property'
import { hidesAsNotFound, TE_CUIDA_NOT_FOUND, teCuidaDetailCorePath } from '@/shared/lib/te-cuida-bff'

type Params = { params: Promise<{ id: string; adminId: string }> }

/** ops-21 (D7): owner read-only detail of a TuBroki Te Cuida administration. */
export async function GET(request: Request, { params }: Params) {
  const { id, adminId } = await params
  const corePath = teCuidaDetailCorePath(id, adminId)
  if (!corePath) return jsonFail(TE_CUIDA_NOT_FOUND, 404)
  const res = await proxyCorePath(request, corePath)
  if (hidesAsNotFound(res.status)) return jsonFail(TE_CUIDA_NOT_FOUND, 404)
  return res
}
