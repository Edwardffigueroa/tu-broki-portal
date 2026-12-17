import {
  orderIdFromTrackId,
  resolveServicioTrackId,
  sameTrackId,
  servicioDetailPath,
  trackMatchesId,
} from '../track-id'
import {
  canonicalSafeNextPath,
  canonicalServicioPathname,
} from '@/shared/lib/canonical-servicio-path'

describe('resolveServicioTrackId', () => {
  it('decodes the colon once or twice', () => {
    expect(resolveServicioTrackId('order:abc')).toBe('order:abc')
    expect(resolveServicioTrackId('order%3Aabc')).toBe('order:abc')
    expect(resolveServicioTrackId('order%253Aabc')).toBe('order:abc')
  })
})

describe('sameTrackId / trackMatchesId', () => {
  it('treats encoded and plain ids as the same track', () => {
    expect(sameTrackId('order%3Aabc', 'order:abc')).toBe(true)
    expect(trackMatchesId('order:abc', 'order%3Aabc')).toBe(true)
    expect(orderIdFromTrackId('order%3Acmx1')).toBe('cmx1')
  })

  it('does not match another track just because the id is a suffix', () => {
    expect(trackMatchesId('foo-cmx1', 'order:cmx1')).toBe(false)
    expect(trackMatchesId('addon:cmx1', 'order:cmx1')).toBe(false)
  })
})

describe('servicioDetailPath', () => {
  it('uses a slash, not a colon, for order tracks', () => {
    expect(servicioDetailPath('order:cmx1')).toBe('/servicios/order/cmx1')
    expect(servicioDetailPath('order:cmx1', 'prop-1')).toBe('/servicios/order/cmx1?inmueble=prop-1')
  })

  it('uses a slash for addon and admin tracks', () => {
    expect(servicioDetailPath('addon:pol-1')).toBe('/servicios/addon/pol-1')
    expect(servicioDetailPath('admin:adm-1', 'prop-1')).toBe(
      '/servicios/admin/adm-1?inmueble=prop-1',
    )
  })
})

describe('canonicalServicioPathname', () => {
  it('rewrites the colon form Ops used to copy', () => {
    expect(canonicalServicioPathname('/servicios/order:cmx1')).toBe('/servicios/order/cmx1')
    expect(canonicalServicioPathname('/servicios/order%3Acmx1')).toBe('/servicios/order/cmx1')
    expect(canonicalServicioPathname('/servicios/addon:pol-1')).toBe('/servicios/addon/pol-1')
    expect(canonicalServicioPathname('/servicios/addon%3Apol-1')).toBe('/servicios/addon/pol-1')
  })

  it('leaves the slash form and other paths alone', () => {
    expect(canonicalServicioPathname('/servicios/order/cmx1')).toBeNull()
    expect(canonicalServicioPathname('/servicios')).toBeNull()
    expect(canonicalServicioPathname('/mis-inmuebles/x')).toBeNull()
  })
})

describe('canonicalSafeNextPath', () => {
  it('canonizes colon tracks inside login next', () => {
    expect(canonicalSafeNextPath('/servicios/order:cmx1?inmueble=p1')).toBe(
      '/servicios/order/cmx1?inmueble=p1',
    )
    expect(canonicalSafeNextPath('/servicios/addon%3Apol-1')).toBe('/servicios/addon/pol-1')
  })

  it('still rejects off-origin values', () => {
    expect(canonicalSafeNextPath('https://evil.test')).toBeNull()
  })
})
