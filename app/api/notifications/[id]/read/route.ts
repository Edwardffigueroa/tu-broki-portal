import { jsonFail } from '@/shared/lib/api-response'
import { proxyCoreWithToken } from '@/shared/lib/proxy-core-token'
import { isNotificationId } from '@/shared/schemas/notifications'

type Params = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: Params) {
  const { id } = await params
  if (!isNotificationId(id)) return jsonFail('Notificación no encontrada', 404)
  return proxyCoreWithToken(
    `/api/portal/notifications/${encodeURIComponent(id)}/read`,
    { method: 'POST' },
    'No pudimos marcar la notificación'
  )
}
