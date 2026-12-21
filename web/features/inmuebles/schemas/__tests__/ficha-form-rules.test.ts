import { emptyFichaValues, type FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'
import {
  fichaVisibility,
  formatCopInput,
  formatPhoneInput,
  normalizeUrlInput,
  sanitizeDecimalInput,
  sanitizeIntInput,
} from '@/web/features/inmuebles/ficha/ficha-input'
import {
  dirtyFichaSteps,
  payloadForStep,
  payloadForSteps,
  profilePatchFromFicha,
} from '@/web/features/inmuebles/ficha/ficha-payload'
import { issuesForStep } from '../ficha-form-schema'

const TODAY = new Date(2026, 11, 18)

function paths(step: Parameters<typeof issuesForStep>[0], values: FichaValues) {
  return issuesForStep(step, values, { today: TODAY }).map((issue) => issue.path)
}

function detalles(): FichaValues {
  const values = emptyFichaValues()
  values.propertyRegime = 'conjunto_residencial'
  values.accessType = 'porteria_24h'
  values.propertyUse = 'residencial'
  values.propertyCondition = 'usado'
  values.area = '65,5'
  values.bedrooms = '3'
  values.bathrooms = '2'
  return values
}

function financieros(): FichaValues {
  const values = emptyFichaValues()
  values.rentalPrice = '2.000.000'
  values.minContractMonths = '12'
  values.availableDate = '2026-12-20'
  return values
}

describe('input masks', () => {
  it('formats money, phones, decimals and counts while typing', () => {
    expect(formatCopInput('2000000')).toBe('2.000.000')
    expect(formatCopInput('$ 1.500.000 COP')).toBe('1.500.000')
    expect(formatCopInput('abc')).toBe('')
    expect(formatPhoneInput('+57 300 123 4567')).toBe('300 123 4567')
    expect(formatPhoneInput('30012')).toBe('300 12')
    expect(sanitizeDecimalInput('65.5')).toBe('65,5')
    expect(sanitizeIntInput('007', 40)).toBe('7')
    expect(sanitizeIntInput('99', 40)).toBe('40')
    expect(normalizeUrlInput('youtu.be/abc')).toBe('https://youtu.be/abc')
  })
})

describe('ubicación', () => {
  it('asks for a number in the address', () => {
    const values = emptyFichaValues()
    values.address = 'Barrio Granada'
    values.addressComplement = 'Apto 301'
    values.city = 'Cali'
    values.department = 'Valle del Cauca'
    values.neighborhood = 'Granada'
    expect(paths('ubicacion', values)).toEqual(['address'])
    values.address = 'Cra 43A # 1-50'
    expect(paths('ubicacion', values)).toEqual([])
  })
})

describe('detalles', () => {
  it('passes with the basics and a decimal area', () => {
    expect(paths('detalles', detalles())).toEqual([])
  })

  it('rejects a private area bigger than the built area', () => {
    const values = detalles()
    values.privateAreaM2 = '80'
    expect(paths('detalles', values)).toEqual(['privateAreaM2'])
  })

  it('rejects rooms over the limit and malformed matrícula', () => {
    const values = detalles()
    values.bedrooms = '41'
    values.officialId = 'abc'
    expect(paths('detalles', values).sort()).toEqual(['bedrooms', 'officialId'])
    values.bedrooms = '3'
    values.officialId = '50c - 1234567'
    expect(paths('detalles', values)).toEqual([])
  })

  it('asks how many trash deposits only when there is one', () => {
    const values = detalles()
    values.trashDeposit = 'si'
    expect(paths('detalles', values)).toEqual(['trashDepositCount'])
    values.trashDeposit = 'no'
    expect(paths('detalles', values)).toEqual([])
  })

  it('clears fields that do not apply to the type', () => {
    const values = detalles()
    values.propertyType = 'lote'
    values.floor = '3'
    values.bedrooms = '2'
    values.parkingSpaces = '0'
    values.parkingType = 'comunitario'
    const payload = payloadForStep('detalles', values)
    expect(payload.floor).toBeNull()
    expect(payload.bedrooms).toBeNull()
    expect(payload.parkingType).toBeNull()
    expect(payload.area).toBe(65.5)
    expect(fichaVisibility(values).lotArea).toBe(true)
  })
})

describe('financieros', () => {
  it('passes with canon, contract and date', () => {
    expect(paths('financieros', financieros())).toEqual([])
  })

  it('requires a realistic canon', () => {
    const values = financieros()
    values.rentalPrice = '50.000'
    expect(paths('financieros', values)).toEqual(['rentalPrice'])
  })

  it('keeps included admin below the canon', () => {
    const values = financieros()
    values.adminFee = '2.500.000'
    values.adminIncluded = true
    expect(paths('financieros', values)).toEqual(['adminFee'])
  })

  it('asks which services are included when the box is checked', () => {
    const values = financieros()
    values.publicServicesIncluded = true
    expect(paths('financieros', values)).toEqual(['includedServices'])
    values.includedServices = ['agua']
    expect(paths('financieros', values)).toEqual([])
  })

  it('rejects dates more than a year ahead and contracts over 120 months', () => {
    const values = financieros()
    values.availableDate = '2028-01-10'
    values.minContractMonths = '200'
    expect(paths('financieros', values).sort()).toEqual(['availableDate', 'minContractMonths'])
  })
})

describe('propietario', () => {
  function owner(): FichaValues {
    const values = emptyFichaValues()
    values.showingPerson = ['propietario']
    values.showingPersonFirstName = 'Ana María'
    values.showingPersonLastName = 'Pérez'
    values.visitPhone = '300 123 4567'
    values.visitEmail = 'ana@correo.com'
    values.visitSchedule = { ...values.visitSchedule, lunes: ['8_12'] }
    return values
  }

  it('accepts a masked phone and sends only digits', () => {
    const values = owner()
    expect(paths('propietario', values)).toEqual([])
    expect(payloadForStep('propietario', values).visitPhone).toBe('3001234567')
  })

  it('rejects numbers in names and a bad cédula', () => {
    const values = owner()
    values.showingPersonFirstName = 'Ana2'
    values.documentType = 'CC'
    values.documentNumber = '12AB'
    expect(paths('propietario', values).sort()).toEqual(['documentNumber', 'showingPersonFirstName'])
  })

  it('asks for the document type when only the number is filled', () => {
    const values = owner()
    values.documentNumber = '1144123456'
    expect(paths('propietario', values)).toEqual(['documentType'])
  })

  it('normalizes the cédula and phone for the profile', () => {
    const values = owner()
    values.documentType = 'CC'
    values.documentNumber = '1.144.123.456'
    values.ownerPhone = '310 555 1234'
    expect(profilePatchFromFicha(values, undefined)).toMatchObject({
      documentNumber: '1144123456',
      phone: '3105551234',
    })
  })
})

describe('explicit save', () => {
  it('lists only the sections with changed fields, in order', () => {
    expect(dirtyFichaSteps({ rentalPrice: true, area: true, visitSchedule: { lunes: [true] } })).toEqual([
      'detalles',
      'financieros',
      'propietario',
    ])
    expect(dirtyFichaSteps({ area: false })).toEqual([])
  })

  it('merges several sections into one request', () => {
    const values = financieros()
    values.area = '70'
    const body = payloadForSteps(['detalles', 'financieros'], values)
    expect(body.area).toBe(70)
    expect(body.rentalPrice).toBe(2_000_000)
    expect(body).not.toHaveProperty('visitSchedule')
  })
})

describe('local backup', () => {
  it('keeps only changed fields and describes its age', () => {
    const { changedValues, backupAge, fichaBackupKey } = jest.requireActual('@/web/features/inmuebles/ficha/ficha-backup')
    const values = financieros()
    expect(changedValues(values, { rentalPrice: true, area: false })).toEqual({ rentalPrice: '2.000.000' })
    expect(backupAge(Date.now() - 5 * 60000)).toBe('hace 5 min')
    expect(fichaBackupKey(null, 'case-1')).toBe('tubroki:ficha-backup:nuevo:case-1')
  })
})

describe('photo guide', () => {
  it('maps portal types to the closest guide and lists zones with examples', () => {
    const { guideTypeFor, zonesForPropertyType } = jest.requireActual('@/web/features/inmuebles/photo-guide/guide-data')
    expect(guideTypeFor('consultorio')).toBe('oficina')
    expect(guideTypeFor('apartaestudio')).toBe('apartamento')
    const zones = zonesForPropertyType('lote')
    expect(zones.map((zone: { key: string }) => zone.key)).toContain('lote-linderos')
    expect(zones.every((zone: { ok?: string }) => zone.ok?.startsWith('/photo-guide-examples/'))).toBe(true)
  })
})
