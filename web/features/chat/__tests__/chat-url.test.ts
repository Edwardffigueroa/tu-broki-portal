import {
  chatContextFromUrl,
  hasChatParam,
  resolveNotificationHref,
  withoutChatParam,
} from '@/web/features/chat/chat-url'

const ORIGIN = 'https://portal.tubroki.com'

describe('chatContextFromUrl', () => {
  it('reads chat flag, caseId and orderId from an order deep link', () => {
    const ctx = chatContextFromUrl('/servicios/order/ord_1', new URLSearchParams('chat=1&caseId=case_9'))
    expect(ctx).toEqual({ wantsChat: true, caseId: 'case_9', orderId: 'ord_1' })
  })

  it('returns nulls outside an order page', () => {
    expect(chatContextFromUrl('/mis-inmuebles', new URLSearchParams())).toEqual({
      wantsChat: false,
      caseId: null,
      orderId: null,
    })
  })
})

describe('withoutChatParam', () => {
  it('drops chat=1 and keeps the rest', () => {
    expect(withoutChatParam('/servicios/order/o1', new URLSearchParams('chat=1&caseId=c1'))).toBe(
      '/servicios/order/o1?caseId=c1'
    )
    expect(withoutChatParam('/servicios', new URLSearchParams('chat=1'))).toBe('/servicios')
  })
})

describe('hasChatParam', () => {
  it('detects chat=1 only in the query', () => {
    expect(hasChatParam('/servicios/order/o1?chat=1&caseId=c1')).toBe(true)
    expect(hasChatParam('/servicios/order/o1?caseId=c1')).toBe(false)
    expect(hasChatParam('/servicios/order/o1')).toBe(false)
  })
})

describe('resolveNotificationHref', () => {
  const href = '/servicios/order/o1?chat=1&caseId=c1'

  it('keeps relative paths when the chat is enabled', () => {
    expect(resolveNotificationHref(href, ORIGIN, true)).toBe(href)
  })

  it('strips chat=1 when the chat is disabled', () => {
    expect(resolveNotificationHref(href, ORIGIN, false)).toBe('/servicios/order/o1?caseId=c1')
  })

  it('accepts absolute URLs only on the portal origin', () => {
    expect(resolveNotificationHref(`${ORIGIN}${href}`, ORIGIN, true)).toBe(href)
    expect(resolveNotificationHref(`https://evil.example${href}`, ORIGIN, true)).toBeNull()
  })

  it('rejects protocol-relative and empty hrefs', () => {
    expect(resolveNotificationHref('//evil.example/x', ORIGIN, true)).toBeNull()
    expect(resolveNotificationHref(null, ORIGIN, true)).toBeNull()
  })
})
