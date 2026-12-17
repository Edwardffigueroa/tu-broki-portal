import { safeNextPath } from '@/shared/lib/safe-next-path'

describe('safeNextPath', () => {
  it('keeps relative app paths including order deep links', () => {
    expect(safeNextPath('/servicios/order:abc')).toBe('/servicios/order:abc')
    expect(safeNextPath('/servicios/order/abc')).toBe('/servicios/order/abc')
    expect(safeNextPath('/mis-inmuebles/nuevo?caseId=c1')).toBe('/mis-inmuebles/nuevo?caseId=c1')
  })

  it('rejects protocol-relative and empty values', () => {
    expect(safeNextPath('//evil.test')).toBeNull()
    expect(safeNextPath('https://evil.test')).toBeNull()
    expect(safeNextPath('')).toBeNull()
    expect(safeNextPath(null)).toBeNull()
  })
})
