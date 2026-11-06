import { APP_PREFIXES, isAppRoute } from '@/shared/lib/app-route-prefixes'

describe('APP_PREFIXES (proxy source of truth)', () => {
  it('protects TuBroki Expert behind session', () => {
    expect(APP_PREFIXES).toContain('/expert')
  })

  it('matches expert and nested paths', () => {
    expect(isAppRoute('/expert')).toBe(true)
    expect(isAppRoute('/expert/history')).toBe(true)
    expect(isAppRoute('/login')).toBe(false)
  })
})
