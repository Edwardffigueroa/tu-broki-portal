import { isPortalId } from '@/shared/lib/portal-id'
import { hidesAsNotFound, teCuidaDetailCorePath } from '@/shared/lib/te-cuida-bff'

describe('isPortalId', () => {
  it.each(['cmabc123def456ghi789', '3f2b9c1e-8a4d-4c2e-9b1a-0f6d2e7c5a11', 'adm_1', 'A'])('accepts %s', (id) => {
    expect(isPortalId(id)).toBe(true)
  })

  it.each(['', '..', '../x', 'a/b', 'a b', 'a%2Fb', 'x'.repeat(65)])('rejects %p', (id) => {
    expect(isPortalId(id)).toBe(false)
  })

  it('rejects null and undefined', () => {
    expect(isPortalId(null)).toBe(false)
    expect(isPortalId(undefined)).toBe(false)
  })
})

describe('Te Cuida BFF helpers', () => {
  it('builds the core path only with valid ids', () => {
    expect(teCuidaDetailCorePath('prop-1', 'adm-1')).toBe('/api/properties/prop-1/te-cuida/adm-1')
    expect(teCuidaDetailCorePath('..', 'adm-1')).toBeNull()
    expect(teCuidaDetailCorePath('prop-1', 'a/b')).toBeNull()
  })

  it('hides 403 and 404 as not found, keeps the rest', () => {
    expect(hidesAsNotFound(403)).toBe(true)
    expect(hidesAsNotFound(404)).toBe(true)
    expect(hidesAsNotFound(200)).toBe(false)
    expect(hidesAsNotFound(401)).toBe(false)
    expect(hidesAsNotFound(400)).toBe(false)
    expect(hidesAsNotFound(502)).toBe(false)
  })
})
