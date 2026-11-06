import { canSubmitCreateDraft } from '@/web/features/inmuebles/lib/create-wizard'

describe('canSubmitCreateDraft', () => {
  it('blocks draft creation on tipo and ubicación', () => {
    expect(canSubmitCreateDraft(0)).toBe(false)
    expect(canSubmitCreateDraft(1)).toBe(false)
  })

  it('allows draft creation only on detalles', () => {
    expect(canSubmitCreateDraft(2)).toBe(true)
  })
})
