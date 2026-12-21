import { apiRequest } from '@/shared/lib/api-request'
import {
  markNotificationReadSchema,
  NOTIFICATIONS_DEFAULT_LIMIT,
  portalNotificationsPageSchema,
  type PortalNotificationsPage,
} from '@/shared/schemas/notifications'

export async function fetchNotifications(
  limit = NOTIFICATIONS_DEFAULT_LIMIT
): Promise<PortalNotificationsPage> {
  const res = await apiRequest<unknown>(`/api/notifications?limit=${limit}`)
  if (!res.success) throw new Error(res.error)
  const parsed = portalNotificationsPageSchema.safeParse(res.data)
  if (!parsed.success) throw new Error('Respuesta inválida del servidor')
  return parsed.data
}

export async function markNotificationRead(id: string) {
  const res = await apiRequest<unknown>(`/api/notifications/${encodeURIComponent(id)}/read`, {
    method: 'POST',
  })
  if (!res.success) throw new Error(res.error)
  const parsed = markNotificationReadSchema.safeParse(res.data)
  if (!parsed.success) throw new Error('Respuesta inválida del servidor')
  return parsed.data
}
