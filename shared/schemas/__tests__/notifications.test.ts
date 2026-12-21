import {
  isNotificationId,
  NOTIFICATIONS_DEFAULT_LIMIT,
  NOTIFICATIONS_MAX_LIMIT,
  parseNotificationsLimit,
  portalNotificationsPageSchema,
} from '@/shared/schemas/notifications'
import { markReadInPage } from '@/web/use-queries/hooks/use-notifications'

describe('parseNotificationsLimit', () => {
  it('defaults and clamps', () => {
    expect(parseNotificationsLimit(null)).toBe(NOTIFICATIONS_DEFAULT_LIMIT)
    expect(parseNotificationsLimit('abc')).toBe(NOTIFICATIONS_DEFAULT_LIMIT)
    expect(parseNotificationsLimit('0')).toBe(NOTIFICATIONS_DEFAULT_LIMIT)
    expect(parseNotificationsLimit('5')).toBe(5)
    expect(parseNotificationsLimit('999')).toBe(NOTIFICATIONS_MAX_LIMIT)
  })
})

describe('isNotificationId', () => {
  it('accepts cuid/uuid-like ids and rejects path tricks', () => {
    expect(isNotificationId('clx1abc_DEF-9')).toBe(true)
    expect(isNotificationId('../me')).toBe(false)
    expect(isNotificationId('')).toBe(false)
  })
})

describe('markReadInPage', () => {
  const page = portalNotificationsPageSchema.parse({
    unreadCount: 1,
    items: [
      {
        id: 'n1',
        kind: 'ops_broki_chat_lab',
        title: 'Broki te escribió',
        body: null,
        href: '/servicios/order/o1?chat=1&caseId=c1',
        caseId: 'c1',
        readAt: null,
        createdAt: '2026-12-17T20:00:00.000Z',
      },
    ],
  })

  it('marks the item read and decrements unread once', () => {
    const next = markReadInPage(page, 'n1', '2026-12-17T21:00:00.000Z')
    expect(next.items[0].readAt).toBe('2026-12-17T21:00:00.000Z')
    expect(next.unreadCount).toBe(0)
    expect(markReadInPage(next, 'n1', 'later')).toBe(next)
  })
})
