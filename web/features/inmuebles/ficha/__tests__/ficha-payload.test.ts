import { draftPayload, extraCreatePayload, payloadForStep } from '../ficha-payload'
import { emptyFichaValues, fichaValuesFromSources } from '../ficha-values'

describe('payloadForStep', () => {
  it('copies the matrícula into ctl so Ops can close act-ctl on both detalles and fotos', () => {
    const values = emptyFichaValues()
    values.officialId = '001-9988'
    const detalles = payloadForStep('detalles', values)
    expect(detalles.officialId).toBe('001-9988')
    expect(detalles.ctl).toBe('001-9988')
    const fotos = payloadForStep('fotos', values)
    expect(fotos.officialId).toBe('001-9988')
    expect(fotos.ctl).toBe('001-9988')
  })

  it('parses Colombian COP money with single or multiple dots without dividing by 1000', () => {
    const values = emptyFichaValues()
    values.rentalPrice = '850.000'
    values.adminFee = '300.000'
    values.publicServicesApprox = '2.000.000'
    const payload = payloadForStep('financieros', values)
    expect(payload.rentalPrice).toBe(850000)
    expect(payload.adminFee).toBe(300000)
    expect(payload.publicServicesApprox).toBe(2000000)
  })

  it('keeps decimal precision for areas', () => {
    const values = emptyFichaValues()
    values.area = '65.5'
    values.privateAreaM2 = '60,25'
    const payload = payloadForStep('detalles', values)
    expect(payload.area).toBe(65.5)
    expect(payload.privateAreaM2).toBe(60.25)
  })

  it('sends null when clearing optional fields on update', () => {
    const values = emptyFichaValues()
    const detalles = payloadForStep('detalles', values, 'update')
    expect(detalles.officialId).toBeNull()
    expect(detalles.ctl).toBeNull()
    expect(detalles.description).toBeNull()
    const financieros = payloadForStep('financieros', values, 'update')
    expect(financieros.adminFee).toBeNull()
    expect(financieros.rules).toBeNull()
  })

  it('sends visitSchedule keys lunes..domingo and windows 8_12 / 2_5 / 5_7', () => {
    const values = emptyFichaValues()
    values.visitSchedule = {
      lunes: ['8_12'],
      martes: [],
      miercoles: ['2_5'],
      jueves: [],
      viernes: ['5_7'],
      sabado: [],
      domingo: [],
    }
    expect(payloadForStep('propietario', values).visitSchedule).toEqual(values.visitSchedule)
  })

  it('maps furnished landing values to core enums and back on reload', () => {
    const values = emptyFichaValues()
    values.furnished = 'parcial'
    expect(payloadForStep('financieros', values).furnished).toBe('parcialmente')
    values.furnished = 'total'
    expect(payloadForStep('financieros', values).furnished).toBe('si')

    expect(
      fichaValuesFromSources({
        id: 'p1',
        name: 'Apto',
        address: 'Cra 1',
        city: 'Cali',
        propertyType: 'apartamento',
        status: 'pending',
        verified: false,
        createdAt: '2026-01-01',
        furnished: 'si',
      } as never, undefined).furnished
    ).toBe('total')

    expect(
      fichaValuesFromSources({
        id: 'p1',
        name: 'Apto',
        address: 'Cra 1',
        city: 'Cali',
        propertyType: 'apartamento',
        status: 'pending',
        verified: false,
        createdAt: '2026-01-01',
        furnished: 'parcialmente',
      } as never, undefined).furnished
    ).toBe('parcial')
  })

  it('collects extra non-empty step fields during create', () => {
    const values = emptyFichaValues()
    values.rentalPrice = '1.800.000'
    values.officialId = '001-123'
    const extra = extraCreatePayload(values)
    expect(extra.rentalPrice).toBe(1800000)
    expect(extra.officialId).toBe('001-123')
    expect(extra).not.toHaveProperty('description')
  })
})

describe('draftPayload', () => {
  it('keeps lat/lng optional on the draft and forwards replace when requested', () => {
    const values = emptyFichaValues()
    values.address = 'Calle 15 # 100-20'
    values.addressComplement = 'Apto 301'
    values.city = 'Cali'
    expect(draftPayload(values)).toMatchObject({
      address: 'Calle 15 # 100-20',
      addressComplement: 'Apto 301',
      city: 'Cali',
      country: 'CO',
    })
    expect(draftPayload(values)).not.toHaveProperty('locationLat')
    expect(draftPayload(values)).not.toHaveProperty('replace')
    expect(draftPayload(values, { replace: true }).replace).toBe(true)
  })
})
