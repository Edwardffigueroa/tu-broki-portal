import { createListingSchema } from '@/shared/schemas/property'
import { canSubmitListing, listingFormSchema } from '../listing-form-schema'
import { mapListingFormToPayload } from '../map-listing-payload'
import { listingFormDefaults } from '../listing-form-schema'

const validListing = {
  acceptedTerms: true as const,
  propertyType: 'apartamento',
  name: 'Apartamento en arriendo en Granada, Cali',
  address: 'Cra 43A # 1-50',
  city: 'Cali',
  department: 'Valle del Cauca',
  neighborhood: 'Granada',
  bedrooms: 2,
  bathrooms: 2,
  parkingSpaces: 1,
  estrato: 4,
  rentalPrice: 1_800_000,
  adminIncluded: true,
  contractType: 'contrato_directo' as const,
  description: 'Apartamento en arriendo en Granada, Cali. 2 alcobas.',
}

describe('createListingSchema', () => {
  it('acepta un listing completo', () => {
    const parsed = createListingSchema.safeParse(validListing)
    expect(parsed.success).toBe(true)
  })

  it('rechaza sin términos', () => {
    const parsed = createListingSchema.safeParse({ ...validListing, acceptedTerms: false })
    expect(parsed.success).toBe(false)
  })

  it('rechaza sin barrio', () => {
    const parsed = createListingSchema.safeParse({ ...validListing, neighborhood: '' })
    expect(parsed.success).toBe(false)
  })

  it('rechaza un canon por encima del tope de la landing', () => {
    const parsed = createListingSchema.safeParse({
      ...validListing,
      rentalPrice: 99_000_000_001,
    })
    expect(parsed.success).toBe(false)
  })
})

describe('canSubmitListing', () => {
  it('bloquea el submit en tipo y ubicación', () => {
    expect(canSubmitListing(0)).toBe(false)
    expect(canSubmitListing(1)).toBe(false)
  })

  it('permite publicar solo en detalles', () => {
    expect(canSubmitListing(2)).toBe(true)
  })
})

describe('listingFormSchema + mapListingFormToPayload', () => {
  it('exige al menos una foto', () => {
    const parsed = listingFormSchema.safeParse({
      ...listingFormDefaults(),
      propertyType: 'casa',
      department: 'Valle del Cauca',
      city: 'Cali',
      neighborhoodSelect: 'Granada',
      address: 'Calle 5 # 10-20',
      bedrooms: '2',
      bathrooms: '1',
      parking: '0',
      stratum: '3',
      price: '1800000',
      acceptedTerms: true,
    })
    expect(parsed.success).toBe(false)
  })

  it('mapea barrio otro y arma la descripción', () => {
    const file = new File(['x'], 'portada.jpg', { type: 'image/jpeg' })
    const values = listingFormSchema.parse({
      ...listingFormDefaults(),
      images: [file],
      propertyType: 'habitacion',
      department: 'Valle del Cauca',
      city: 'Cali',
      neighborhoodSelect: 'otro',
      neighborhoodOther: 'Perros',
      address: 'Calle 5 # 10-20',
      bedrooms: '1',
      bathrooms: '1',
      parking: '1',
      stratum: '2',
      price: '1800000',
      pets: 'depende',
      amenities: ['piscina'],
      comments: 'Depósito 1 mes.',
      acceptedTerms: true,
    })
    const payload = mapListingFormToPayload(values)
    expect(payload.neighborhood).toBe('Perros')
    expect(payload.description).toContain('Habitación en arriendo en Perros, Cali')
    expect(payload.description).toContain('Mascotas sujetas a negociación')
    expect(payload.description).toContain('Amenidades: Piscina')
    expect(payload.rentalPrice).toBe(1_800_000)
    expect(payload.acceptedTerms).toBe(true)
  })
})
