import { emptyFichaValues } from '@/web/features/inmuebles/ficha/ficha-values'
import { issuesForStep, stepLooksComplete } from '../ficha-form-schema'

describe('ficha-form-schema', () => {
  it('requires tipo and does not mention venta', () => {
    const values = emptyFichaValues()
    values.propertyType = ''
    const issues = issuesForStep('tipo', values)
    expect(issues[0]?.message).toBe('Elige el tipo de inmueble')
    expect(issues.some((issue) => /venta/i.test(issue.message))).toBe(false)
  })

  it('requires complement and city to leave ubicación', () => {
    const values = emptyFichaValues()
    values.address = 'Calle 15 # 100-20'
    values.addressComplement = ''
    values.city = 'Cali'
    values.department = 'Valle del Cauca'
    values.neighborhood = 'Granada'
    expect(issuesForStep('ubicacion', values).map((issue) => issue.path)).toContain('addressComplement')
    values.addressComplement = 'Apto 301'
    expect(issuesForStep('ubicacion', values)).toEqual([])
  })

  it('does not block fotos without photos unless asked', () => {
    const values = emptyFichaValues()
    expect(issuesForStep('fotos', values, { photoCount: 0 })).toEqual([])
    expect(issuesForStep('fotos', values, { photoCount: 0, requirePhotos: true })[0]?.path).toBe('images')
    expect(stepLooksComplete('fotos', values, 0)).toBe(false)
  })

  it('requires visit schedule on propietario', () => {
    const values = emptyFichaValues()
    values.showingPerson = ['propietario']
    values.showingPersonFirstName = 'Ana'
    values.showingPersonLastName = 'Pérez'
    values.visitPhone = '3001234567'
    values.visitEmail = 'ana@correo.com'
    expect(issuesForStep('propietario', values)[0]?.path).toBe('visitSchedule')
    values.visitSchedule = { ...values.visitSchedule, lunes: ['8_12'] }
    expect(issuesForStep('propietario', values)).toEqual([])
  })

  it('allows non-residential types without bedrooms and lote without bathrooms', () => {
    const base = emptyFichaValues()
    base.propertyRegime = 'edificio'
    base.accessType = 'porteria_24h'
    base.propertyUse = 'comercial'
    base.propertyCondition = 'usado'
    base.area = '80'

    base.propertyType = 'apartamento'
    expect(issuesForStep('detalles', base).map((i) => i.path)).toEqual(['bedrooms', 'bathrooms'])

    base.propertyType = 'local'
    expect(issuesForStep('detalles', base).map((i) => i.path)).toEqual(['bathrooms'])
    base.bathrooms = '1'
    expect(issuesForStep('detalles', base)).toEqual([])

    base.propertyType = 'lote'
    base.bathrooms = ''
    expect(issuesForStep('detalles', base)).toEqual([])
  })

  it('accepts COP rental prices formatted with a single dot', () => {
    const values = emptyFichaValues()
    values.rentalPrice = '850.000'
    values.minContractMonths = '12'
    values.availableDate = '2026-12-20'
    expect(issuesForStep('financieros', values)).toEqual([])
  })
})
