import { LISTING_COMMENTS_MAX } from '@/shared/lib/listing-catalog'
import {
  buildPropertyListingDescription,
  buildPropertyListingDescriptionFromForm,
} from '../listing-description'

describe('buildPropertyListingDescription', () => {
  it('arma el copy estructurado', () => {
    const text = buildPropertyListingDescription({
      propertyType: 'habitacion',
      neighborhood: 'Perros',
      city: 'Cali',
      areaBuilt: 12,
      areaTotal: 100,
      bedrooms: 1,
      bathrooms: 1,
      parking: 1,
      stratum: 2,
      price: 1_800_000,
      pets: 'depende',
      amenities: ['piscina'],
      comments: 'Depósito 1 mes.',
    })
    expect(text).toBe(
      'Habitación en arriendo en Perros, Cali. 12 m², 100 m² totales, 1 alcoba, 1 baño, 1 parqueadero. Estrato 2. Canon $1.800.000 COP. Mascotas sujetas a negociación. Amenidades: Piscina. Depósito 1 mes.'
    )
  })

  it('omite área 0, estrato N/A y recorta comentarios', () => {
    const long = 'x'.repeat(LISTING_COMMENTS_MAX + 20)
    const text = buildPropertyListingDescription({
      propertyType: 'casa',
      city: 'Manizales',
      areaBuilt: 0,
      areaTotal: 0,
      stratum: 'na',
      comments: long,
    })
    expect(text.endsWith('x'.repeat(LISTING_COMMENTS_MAX))).toBe(true)
    expect(text).not.toMatch(/m²/)
    expect(text).not.toMatch(/Estrato/)
    expect(text.includes(long)).toBe(false)
  })

  it('lee comentarios del form sin ponerlos primero', () => {
    const text = buildPropertyListingDescriptionFromForm({
      propertyType: 'apartamento',
      neighborhoodSelect: 'Granada',
      city: 'Cali',
      bedrooms: '1',
      bathrooms: '1',
      parking: '1',
      stratum: '4',
      price: '1800000',
      amenities: [],
      comments: 'Mínimo 3 meses',
    })
    expect(text.startsWith('Apartamento en arriendo en Granada, Cali')).toBe(true)
    expect(text.endsWith('Mínimo 3 meses')).toBe(true)
  })
})
