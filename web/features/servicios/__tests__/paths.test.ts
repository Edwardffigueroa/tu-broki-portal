import { isServicioDetailPath, withInmueble } from '../paths'

describe('withInmueble', () => {
  it('no agrega nada sin inmueble o con "all"', () => {
    expect(withInmueble('/servicios')).toBe('/servicios')
    expect(withInmueble('/servicios', null)).toBe('/servicios')
    expect(withInmueble('/servicios', 'all')).toBe('/servicios')
  })

  it('agrega el inmueble codificado', () => {
    expect(withInmueble('/servicios', 'a b')).toBe('/servicios?inmueble=a%20b')
  })
})

describe('isServicioDetailPath', () => {
  it('detalle de un servicio', () => {
    expect(isServicioDetailPath('/servicios/abc123')).toBe(true)
    expect(isServicioDetailPath('/servicios/order/cmx1')).toBe(true)
    expect(isServicioDetailPath('/servicios/order:cmx1')).toBe(true)
    expect(isServicioDetailPath('/servicios/addon/pol-1')).toBe(true)
  })

  it('no es detalle: lista y secciones', () => {
    expect(isServicioDetailPath('/servicios')).toBe(false)
    expect(isServicioDetailPath('/servicios/productos')).toBe(false)
    expect(isServicioDetailPath('/servicios/productos/contratos')).toBe(false)
  })
})
