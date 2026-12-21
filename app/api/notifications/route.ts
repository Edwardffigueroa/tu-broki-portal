import { proxyCoreWithToken } from '@/shared/lib/proxy-core-token'
import { parseNotificationsLimit } from '@/shared/schemas/notifications'

export async function GET(request: Request) {
  const limit = parseNotificationsLimit(new URL(request.url).searchParams.get('limit'))
  return proxyCoreWithToken(
    `/api/portal/notifications?limit=${limit}`,
    { method: 'GET' },
    'No pudimos cargar tus notificaciones'
  )
}
