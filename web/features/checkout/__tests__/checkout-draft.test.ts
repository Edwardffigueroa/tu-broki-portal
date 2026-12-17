import { LATER, resolveInitialPropertyChoice } from '@/web/features/checkout/checkout-draft'

const props = [
  { id: 'a', eligible: true },
  { id: 'b', eligible: false },
]

describe('resolveInitialPropertyChoice', () => {
  it('keeps an eligible draft choice and LATER', () => {
    expect(resolveInitialPropertyChoice(props, 'a', null)).toBe('a')
    expect(resolveInitialPropertyChoice(props, LATER, 'a')).toBe(LATER)
  })

  it('resets a draft choice that is no longer eligible or gone', () => {
    expect(resolveInitialPropertyChoice(props, 'b', null)).toBe('')
    expect(resolveInitialPropertyChoice(props, 'deleted', null)).toBe('')
  })

  it('falls back to a valid ?inmueble= hint', () => {
    expect(resolveInitialPropertyChoice(props, 'b', 'a')).toBe('a')
    expect(resolveInitialPropertyChoice(props, undefined, 'b')).toBe('')
  })

  it('uses LATER when nothing is eligible', () => {
    expect(resolveInitialPropertyChoice([{ id: 'b', eligible: false }], 'b', null)).toBe(LATER)
    expect(resolveInitialPropertyChoice([], undefined, undefined)).toBe(LATER)
  })
})
