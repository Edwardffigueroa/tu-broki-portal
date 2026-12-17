import { LISTING_AMENITIES, LISTING_COMMENTS_MAX } from '@/shared/lib/listing-catalog'
import { buildPropertyListingTitle } from '@/web/features/inmuebles/publicar/listing-title'

const AMENITY_LABELS = Object.fromEntries(LISTING_AMENITIES.map((opt) => [opt.value, opt.label]))

function toNum(value: unknown): number | undefined {
  if (value == null || value === '') return undefined
  const n = Number(String(value).replace(/[^\d.-]/g, ''))
  return Number.isFinite(n) ? n : undefined
}

function formatArea(n: number): string {
  return `${n} m²`
}

function formatCop(n: number): string {
  const amount = Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `$${amount} COP`
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

function petsLine(pets: string | null | undefined): string | null {
  const key = String(pets || '').trim().toLowerCase()
  if (key === 'si') return 'Se permiten mascotas'
  if (key === 'no') return 'No se permiten mascotas'
  if (key === 'depende') return 'Mascotas sujetas a negociación'
  return null
}

function amenityLine(amenities: string[] | undefined): string | null {
  if (!amenities?.length) return null
  const labels = amenities.map((id) => AMENITY_LABELS[id] || id).filter(Boolean)
  if (!labels.length) return null
  return `Amenidades: ${labels.join(', ')}`
}

export type ListingDescriptionInput = {
  propertyType: string
  neighborhood?: string | null
  city: string
  areaBuilt?: number | null
  areaTotal?: number | null
  bedrooms?: number | null
  bathrooms?: number | null
  parking?: number | null
  stratum?: string | number | null
  price?: number | null
  pets?: string | null
  amenities?: string[]
  comments?: string | null
}

export function buildPropertyListingDescription(input: ListingDescriptionInput): string {
  const title = buildPropertyListingTitle({
    propertyType: input.propertyType,
    neighborhood: input.neighborhood,
    city: input.city,
  })

  const specs: string[] = []
  if (input.areaBuilt != null && input.areaBuilt > 0) specs.push(formatArea(input.areaBuilt))
  if (input.areaTotal != null && input.areaTotal > 0) specs.push(`${formatArea(input.areaTotal)} totales`)
  if (input.bedrooms != null && Number.isFinite(input.bedrooms)) {
    specs.push(plural(input.bedrooms, 'alcoba', 'alcobas'))
  }
  if (input.bathrooms != null && Number.isFinite(input.bathrooms)) {
    specs.push(plural(input.bathrooms, 'baño', 'baños'))
  }
  if (input.parking != null && Number.isFinite(input.parking)) {
    specs.push(plural(input.parking, 'parqueadero', 'parqueaderos'))
  }

  const parts: string[] = [title]
  if (specs.length) parts.push(specs.join(', '))
  const stratum = input.stratum == null ? '' : String(input.stratum).trim().toLowerCase()
  if (stratum && stratum !== 'na') parts.push(`Estrato ${input.stratum}`)
  if (input.price != null && input.price > 0) {
    parts.push(`Canon ${formatCop(input.price)}`)
  }
  const pets = petsLine(input.pets)
  if (pets) parts.push(pets)
  const amenities = amenityLine(input.amenities)
  if (amenities) parts.push(amenities)
  const comments = String(input.comments || '').trim().slice(0, LISTING_COMMENTS_MAX)
  if (comments) parts.push(comments)

  return parts.join('. ')
}

export function resolveListingNeighborhood(form: {
  neighborhoodSelect: string
  neighborhoodOther?: string
}): string {
  if (form.neighborhoodSelect === 'otro') return String(form.neighborhoodOther || '').trim()
  return String(form.neighborhoodSelect || '').trim()
}

export function buildPropertyListingDescriptionFromForm(form: {
  propertyType: string
  neighborhoodSelect: string
  neighborhoodOther?: string
  city: string
  areaBuilt?: string
  areaPrivate?: string
  bedrooms: string
  bathrooms: string
  parking: string
  stratum: string
  price: string
  pets?: string
  amenities: string[]
  comments?: string
}): string {
  const neighborhood = resolveListingNeighborhood(form)
  return buildPropertyListingDescription({
    propertyType: form.propertyType,
    neighborhood: neighborhood || null,
    city: form.city.trim(),
    areaBuilt: toNum(form.areaBuilt) ?? null,
    areaTotal: toNum(form.areaPrivate) ?? null,
    bedrooms: toNum(form.bedrooms) ?? null,
    bathrooms: toNum(form.bathrooms) ?? null,
    parking: toNum(form.parking) ?? null,
    stratum: form.stratum,
    price: toNum(form.price) ?? null,
    pets: form.pets ?? null,
    amenities: form.amenities,
    comments: form.comments ?? null,
  })
}
