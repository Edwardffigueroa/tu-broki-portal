import { FICHA_DOCUMENTS } from '../ficha-options'
import {
  fichaLocationMatches,
  fichaPath,
  resolveFichaStep,
  shouldPersistOnNext,
  stepAfterClick,
} from '../ficha-steps'

describe('ficha-steps', () => {
  it('maps legacy hub sections to pasos', () => {
    expect(resolveFichaStep(null, 'datos')).toBe('detalles')
    expect(resolveFichaStep(null, 'recursos')).toBe('fotos')
    expect(resolveFichaStep(null, 'agendamientos')).toBe('propietario')
    expect(resolveFichaStep('financieros', 'datos')).toBe('financieros')
  })

  it('lets any step click land there', () => {
    expect(stepAfterClick('fotos')).toBe('fotos')
    expect(stepAfterClick('propietario')).toBe('propietario')
  })

  it('persists the draft only when leaving ubicación without a property yet', () => {
    expect(shouldPersistOnNext('ubicacion', false)).toBe(true)
    expect(shouldPersistOnNext('ubicacion', true)).toBe(false)
    expect(shouldPersistOnNext('tipo', false)).toBe(false)
  })

  it('builds create and edit URLs with paso', () => {
    expect(fichaPath({ paso: 'ubicacion', caseId: 'c1' })).toBe(
      '/mis-inmuebles/nuevo?paso=ubicacion&caseId=c1'
    )
    expect(fichaPath({ propertyId: 'p1', paso: 'detalles' })).toBe('/mis-inmuebles/p1?paso=detalles')
    expect(
      fichaPath({
        propertyId: 'p1',
        paso: 'detalles',
        caseId: 'c1',
        volver: '/servicios/order/1',
      })
    ).toBe('/mis-inmuebles/p1?paso=detalles&caseId=c1&volver=%2Fservicios%2Forder%2F1')
    expect(fichaPath({ propertyId: 'p1', paso: 'ubicacion', replace: true })).toBe(
      '/mis-inmuebles/p1?paso=ubicacion&replace=1'
    )
  })

  it('matches ficha location by parsed keys, not serialized query strings', () => {
    const dest = {
      propertyId: 'p1',
      paso: 'ubicacion' as const,
      caseId: 'c1',
      volver: '/servicios/order/1',
      replace: false,
    }
    const searchParams = new URLSearchParams(
      'paso=ubicacion&caseId=c1&volver=%2Fservicios%2Forder%2F1',
    )
    expect(
      fichaLocationMatches({ pathname: '/mis-inmuebles/p1', searchParams }, dest),
    ).toBe(true)
    expect(
      fichaLocationMatches(
        {
          pathname: '/mis-inmuebles/p1',
          searchParams: new URLSearchParams(
            'paso=ubicacion&seccion=datos&caseId=c1&volver=%2Fservicios%2Forder%2F1',
          ),
        },
        dest,
      ),
    ).toBe(false)
    expect(
      fichaLocationMatches(
        { pathname: '/mis-inmuebles/p1', searchParams: new URLSearchParams('paso=detalles&caseId=c1') },
        dest,
      ),
    ).toBe(false)
  })
})

describe('ficha documents', () => {
  it('names the CTL like Ops', () => {
    expect(FICHA_DOCUMENTS.some((doc) => doc.name === 'Certificado de tradición')).toBe(true)
  })
})

