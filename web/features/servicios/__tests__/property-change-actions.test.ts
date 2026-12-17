import { changeWindowCopy, propertyChangeVisibility } from '../property-change-actions'

describe('propertyChangeVisibility', () => {
  it('hides unlink until the API answers', () => {
    expect(propertyChangeVisibility(undefined)).toBe('unknown')
    expect(propertyChangeVisibility(true)).toBe('open')
    expect(propertyChangeVisibility(false)).toBe('locked')
  })
})

describe('changeWindowCopy', () => {
  it('explains the lock after 48 h', () => {
    expect(changeWindowCopy(false, null)).toMatch(/48 h/)
    expect(changeWindowCopy(true, null)).toMatch(/48 horas/)
  })
})
