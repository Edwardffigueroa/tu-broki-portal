import {
  normalizePropertyType,
  propertyTypeLabel,
  PROPERTY_TYPE_VALUES,
} from '@/shared/lib/property-catalog-options'

describe('property catalog', () => {
  it('uses lowercase catalog values', () => {
    expect(PROPERTY_TYPE_VALUES).toContain('apartamento')
    expect(PROPERTY_TYPE_VALUES).not.toContain('Apartamento')
  })

  it('normalizes admin/core and legacy portal casing', () => {
    expect(normalizePropertyType('apartamento')).toBe('apartamento')
    expect(normalizePropertyType('Apartamento')).toBe('apartamento')
    expect(normalizePropertyType('Casa')).toBe('casa')
    expect(normalizePropertyType('Finca')).toBe('otro')
  })

  it('labels for display', () => {
    expect(propertyTypeLabel('apartamento')).toBe('Apartamento')
    expect(propertyTypeLabel('Apartamento')).toBe('Apartamento')
  })
})
