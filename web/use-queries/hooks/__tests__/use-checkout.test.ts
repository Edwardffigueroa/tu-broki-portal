import { checkoutPollInterval, CHECKOUT_POLL_MS } from '@/web/features/checkout/link-property-helpers'

describe('checkoutPollInterval', () => {
  const start = 1_000_000

  it('polls every 3s while pending within 60s', () => {
    expect(checkoutPollInterval({ status: 'pending', caseId: null }, start, start + 5000)).toBe(CHECKOUT_POLL_MS)
  })

  it('keeps polling when approved without caseId yet', () => {
    expect(checkoutPollInterval({ status: 'approved', caseId: null }, start, start + 5000)).toBe(CHECKOUT_POLL_MS)
  })

  it('stops polling once approved with caseId', () => {
    expect(checkoutPollInterval({ status: 'approved', caseId: 'case-1' }, start, start + 5000)).toBe(false)
  })

  it('stops polling on declined or refunded', () => {
    expect(checkoutPollInterval({ status: 'declined', caseId: null }, start, start + 5000)).toBe(false)
    expect(checkoutPollInterval({ status: 'refunded', caseId: null }, start, start + 5000)).toBe(false)
  })

  it('stops polling after 60s timeout even if pending or missing caseId', () => {
    expect(checkoutPollInterval({ status: 'pending', caseId: null }, start, start + 61_000)).toBe(false)
    expect(checkoutPollInterval({ status: 'approved', caseId: null }, start, start + 61_000)).toBe(false)
  })
})
