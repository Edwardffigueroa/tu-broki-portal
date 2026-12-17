import type { z } from 'zod'
import { createListingSchema } from '@/shared/schemas/property'
import { LISTING_AREA_MAX, LISTING_PRICE_MAX } from '@/shared/lib/listing-catalog'
import {
  buildPropertyListingDescriptionFromForm,
  resolveListingNeighborhood,
} from '@/web/features/inmuebles/publicar/listing-description'
import { buildPropertyListingTitle } from '@/web/features/inmuebles/publicar/listing-title'
import type { ListingFormValues } from '@/web/features/inmuebles/publicar/listing-form-schema'

export type CreateListingPayload = z.infer<typeof createListingSchema>

function toNum(value: string | undefined, max?: number): number | undefined {
  if (!value?.trim()) return undefined
  const n = Number(value.replace(/[^\d.-]/g, ''))
  if (!Number.isFinite(n)) return undefined
  if (max != null && n > max) return max
  return n
}

export function mapListingFormToPayload(values: ListingFormValues): CreateListingPayload {
  const neighborhood = resolveListingNeighborhood(values)
  const rentalPrice = toNum(values.price, LISTING_PRICE_MAX) ?? 0
  const description = buildPropertyListingDescriptionFromForm(values)

  return {
    acceptedTerms: true,
    propertyType: values.propertyType,
    name: buildPropertyListingTitle({
      propertyType: values.propertyType,
      neighborhood,
      city: values.city,
    }),
    address: values.address.trim(),
    city: values.city.trim(),
    department: values.department.trim(),
    neighborhood,
    bedrooms: Number(values.bedrooms),
    bathrooms: Number(values.bathrooms),
    parkingSpaces: Number(values.parking),
    estrato: values.stratum === 'na' ? null : Number(values.stratum),
    rentalPrice,
    adminIncluded: values.adminIncluded === 'na' ? null : values.adminIncluded === 'si',
    contractType: values.contractType,
    area: toNum(values.areaBuilt, LISTING_AREA_MAX),
    privateAreaM2: toNum(values.areaPrivate, LISTING_AREA_MAX),
    amenities: values.amenities.length ? values.amenities : undefined,
    petsRules: values.pets ? [values.pets] : undefined,
    description,
  }
}
