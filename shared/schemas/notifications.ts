import { z } from 'zod'

export const portalNotificationSchema = z.object({
  id: z.string(),
  kind: z.string(),
  title: z.string(),
  body: z.string().nullable(),
  href: z.string().nullable(),
  caseId: z.string().nullable(),
  readAt: z.string().nullable(),
  createdAt: z.string(),
})

export const portalNotificationsPageSchema = z.object({
  items: z.array(portalNotificationSchema),
  unreadCount: z.number().int().nonnegative(),
})

export const markNotificationReadSchema = z.object({
  id: z.string(),
  readAt: z.string(),
})

export type PortalNotification = z.infer<typeof portalNotificationSchema>
export type PortalNotificationsPage = z.infer<typeof portalNotificationsPageSchema>

export const NOTIFICATIONS_DEFAULT_LIMIT = 20
export const NOTIFICATIONS_MAX_LIMIT = 50

/** Clamp `?limit=` before forwarding it to the core. */
export function parseNotificationsLimit(raw: string | null): number {
  const n = raw ? Number.parseInt(raw, 10) : Number.NaN
  if (!Number.isFinite(n) || n < 1) return NOTIFICATIONS_DEFAULT_LIMIT
  return Math.min(n, NOTIFICATIONS_MAX_LIMIT)
}

/** Ids are cuid/uuid-like; anything else never reaches the core path. */
export function isNotificationId(raw: string): boolean {
  return /^[A-Za-z0-9_-]{1,64}$/.test(raw)
}
