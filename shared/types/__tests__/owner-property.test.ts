import { ownerPropertySchema } from '@/shared/types/portal'

const listing = {
  id: 'prop-1',
  name: 'Apto',
  address: 'Cra 1',
  city: 'Cali',
  neighborhood: 'Granada',
  propertyType: 'Apartamento',
  businessLine: 'Arriendos',
  bedrooms: 2,
  bathrooms: 1,
  area: 60,
  rentalPrice: 1800000,
  description: null,
  status: 'pending',
  verified: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
}

describe('owner property parse', () => {
  it('keeps the owner listing fields', () => {
    expect(ownerPropertySchema.parse(listing)).toMatchObject({
      id: 'prop-1',
      status: 'pending',
      verified: false,
    })
  })

  it('keeps visit contact fields but drops relations and secrets', () => {
    const parsed = ownerPropertySchema.parse({
      ...listing,
      contacts: [{ phone: '3001112233' }],
      visitPhone: '3001112233',
      slug: 'secreto',
      userId: 'user-1',
      planPurchases: [{ id: 'buy-1' }],
    })

    expect(parsed.visitPhone).toBe('3001112233')
    expect(parsed).not.toHaveProperty('contacts')
    expect(parsed).not.toHaveProperty('slug')
    expect(parsed).not.toHaveProperty('planPurchases')
    expect(parsed).not.toHaveProperty('userId')
    expect(parsed.address).toBe('Cra 1')
  })

  it('drops a listing that is not Arriendos', () => {
    expect(ownerPropertySchema.safeParse({ ...listing, businessLine: 'Ventas' }).success).toBe(false)
  })
})
