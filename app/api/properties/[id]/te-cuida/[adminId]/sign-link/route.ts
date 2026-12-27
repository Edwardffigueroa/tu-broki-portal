import { jsonFail } from '@/shared/lib/api-response'
import { proxyCorePath } from '@/shared/lib/proxy-property'
import { TE_CUIDA_NOT_FOUND, teCuidaSignLinkCorePath } from '@/shared/lib/te-cuida-bff'

type Params = { params: Promise<{ id: string; adminId: string }> }

/** ops-23: fresh signing link of your Te Cuida authorization (`{ url }` or `{ signed: true }`). */
export async function POST(request: Request, { params }: Params) {
  const { id, adminId } = await params
  const corePath = teCuidaSignLinkCorePath(id, adminId)
  if (!corePath) return jsonFail(TE_CUIDA_NOT_FOUND, 404)
  const res = await proxyCorePath(request, corePath, { method: 'POST', body: '{}' })
  if (res.status === 404) return jsonFail(TE_CUIDA_NOT_FOUND, 404)
  return res
}
