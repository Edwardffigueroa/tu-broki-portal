import { emptyFichaValues } from '@/web/features/inmuebles/ficha/ficha-values'
import { issuesForStep } from '@/web/features/inmuebles/schemas/ficha-form-schema'
import { propertyChangeVisibility } from '@/web/features/servicios/property-change-actions'
import { linkServicePropertySchema, updatePropertySchema } from '@/shared/schemas/property'
import { safeNextPath } from '@/shared/lib/safe-next-path'

describe('ficha step validation', () => {
  it('asks for the address complement before leaving ubicación', () => {
    const values = emptyFichaValues()
    values.address = 'Cra 43A # 1-50'
    values.city = 'Cali'
    values.department = 'Valle del Cauca'
    values.neighborhood = 'Granada'
    const issues = issuesForStep('ubicacion', values)
    expect(issues.some((issue) => issue.path === 'addressComplement')).toBe(true)
  })

  it('does not require fotos to be complete before opening that step', () => {
    const values = emptyFichaValues()
    expect(issuesForStep('fotos', values, { requirePhotos: false, photoCount: 0 })).toEqual([])
  })
})

describe('property change window', () => {
  it('hides unlink when the 48 h window is closed or unknown', () => {
    expect(propertyChangeVisibility(false)).toBe('locked')
    expect(propertyChangeVisibility(undefined)).toBe('unknown')
    expect(propertyChangeVisibility(true)).toBe('open')
  })
})

describe('service property link', () => {
  it('allows unlinking with propertyId null', () => {
    expect(linkServicePropertySchema.safeParse({ propertyId: null }).success).toBe(true)
    expect(linkServicePropertySchema.safeParse({ propertyId: 'prop-1' }).success).toBe(true)
    expect(linkServicePropertySchema.safeParse({ propertyId: null, extra: true }).success).toBe(false)
  })

  it('accepts visit schedule and coordinates on update', () => {
    const parsed = updatePropertySchema.safeParse({
      addressComplement: 'Apto 502',
      locationLat: 3.45,
      locationLng: -76.53,
      visitSchedule: { lunes: ['8_12'] },
    })
    expect(parsed.success).toBe(true)
  })
})

describe('safeNextPath', () => {
  it('keeps a relative portal path and rejects open redirects', () => {
    expect(safeNextPath('/servicios/order:abc')).toBe('/servicios/order:abc')
    expect(safeNextPath('//evil.test')).toBeNull()
    expect(safeNextPath('https://evil.test')).toBeNull()
  })
})
