import { patchMeSchema } from '@/shared/schemas/me'

describe('patchMeSchema', () => {
  it('rejects extra keys', () => {
    const r = patchMeSchema.safeParse({
      name: 'Ana',
      lasname: 'Pérez',
      phone: '3001234567',
      role: 'admin',
    })
    expect(r.success).toBe(false)
  })

  it('rejects the placeholder last name', () => {
    const r = patchMeSchema.safeParse({
      name: 'Ana',
      lasname: '.',
      phone: '3001234567',
    })
    expect(r.success).toBe(false)
  })

  it('accepts valid profile', () => {
    const r = patchMeSchema.safeParse({
      name: 'Ana',
      lasname: 'Pérez',
      phone: '3001234567',
    })
    expect(r.success).toBe(true)
  })
})
