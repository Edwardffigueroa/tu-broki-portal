import { canSubmitCreateDraft } from '@/web/features/inmuebles/lib/create-wizard'

describe('canSubmitCreateDraft', () => {
  it('does not create the draft on tipo', () => {
    expect(canSubmitCreateDraft(0)).toBe(false)
  })

  it('creates the draft when leaving ubicación', () => {
    expect(canSubmitCreateDraft(1)).toBe(true)
    expect(canSubmitCreateDraft(2)).toBe(false)
  })
})
