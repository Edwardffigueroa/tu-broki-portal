import { z } from 'zod'
import {
  PROPERTY_TYPE_VALUES,
} from '@/shared/lib/property-catalog-options'
import {
  LISTING_AMENITY_VALUES,
  LISTING_AREA_MAX,
  LISTING_COMMENTS_MAX,
  LISTING_NEIGHBORHOOD_MAX,
  LISTING_PHOTOS_MAX,
  LISTING_PRICE_MAX,
  LISTING_TEXT_MAX,
} from '@/shared/lib/listing-catalog'
import type { CreateWizardStep } from '@/web/features/inmuebles/lib/create-wizard'

const requiredSelect = (message = 'Este campo es obligatorio.') =>
  z.string().trim().min(1, message)

export const listingFormSchema = z
  .object({
    propertyType: z.enum(PROPERTY_TYPE_VALUES, {
      errorMap: () => ({ message: 'Elige el tipo de inmueble' }),
    }),
    images: z
      .array(z.custom<File>((value) => typeof File !== 'undefined' && value instanceof File))
      .min(1, 'Sube al menos una foto del inmueble.')
      .max(LISTING_PHOTOS_MAX, `Hasta ${LISTING_PHOTOS_MAX} fotos.`),
    department: requiredSelect(),
    city: requiredSelect(),
    neighborhoodSelect: requiredSelect('Indica el barrio o sector.'),
    neighborhoodOther: z.string().trim().max(LISTING_NEIGHBORHOOD_MAX).optional(),
    address: z
      .string()
      .trim()
      .min(5, 'Escribe la dirección completa')
      .max(LISTING_TEXT_MAX, 'Dirección demasiado larga'),
    bedrooms: requiredSelect(),
    bathrooms: requiredSelect(),
    parking: requiredSelect(),
    stratum: requiredSelect(),
    contractType: z.enum(['contrato_directo', 'contrato_inmobiliaria'], {
      errorMap: () => ({ message: 'Este campo es obligatorio.' }),
    }),
    price: z
      .string()
      .trim()
      .min(1, 'Este campo es obligatorio.')
      .refine((raw) => {
        const amount = Number(raw.replace(/\D/g, ''))
        return Number.isFinite(amount) && amount > 0 && amount <= LISTING_PRICE_MAX
      }, 'El precio no puede ser mayor a $99.000.000.000.'),
    adminIncluded: z.enum(['si', 'no', 'na'], {
      errorMap: () => ({ message: 'Este campo es obligatorio.' }),
    }),
    areaBuilt: z.string().optional(),
    areaPrivate: z.string().optional(),
    pets: z.enum(['si', 'no', 'depende', '']).optional(),
    amenities: z.array(z.enum(LISTING_AMENITY_VALUES)).max(LISTING_AMENITY_VALUES.length),
    comments: z.string().trim().max(LISTING_COMMENTS_MAX).optional(),
    acceptedTerms: z.boolean().refine((v) => v === true, {
      message: 'Debes aceptar los términos.',
    }),
  })
  .superRefine((vals, ctx) => {
    if (vals.neighborhoodSelect === 'otro' && !vals.neighborhoodOther?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Indica el barrio o sector.',
        path: ['neighborhoodOther'],
      })
    }
    for (const key of ['areaBuilt', 'areaPrivate'] as const) {
      const raw = vals[key]?.trim()
      if (!raw) continue
      const n = Number(raw.replace(',', '.'))
      if (!Number.isFinite(n) || n < 0 || n > LISTING_AREA_MAX) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Área: entre 0 y ${LISTING_AREA_MAX} m²`,
          path: [key],
        })
      }
    }
  })

export type ListingFormValues = z.infer<typeof listingFormSchema>

export const LISTING_STEP_FIELDS: Record<CreateWizardStep, (keyof ListingFormValues)[]> = {
  0: ['propertyType', 'images'],
  1: ['department', 'city', 'neighborhoodSelect', 'neighborhoodOther', 'address'],
  2: [
    'bedrooms',
    'bathrooms',
    'parking',
    'stratum',
    'contractType',
    'price',
    'adminIncluded',
    'acceptedTerms',
  ],
}

export function canSubmitListing(step: CreateWizardStep): boolean {
  return step === 2
}

export function listingFormDefaults(): ListingFormValues {
  return {
    propertyType: 'apartamento',
    images: [],
    department: '',
    city: '',
    neighborhoodSelect: '',
    neighborhoodOther: '',
    address: '',
    bedrooms: '',
    bathrooms: '',
    parking: '',
    stratum: '',
    contractType: 'contrato_directo',
    price: '',
    adminIncluded: 'si',
    areaBuilt: '',
    areaPrivate: '',
    pets: '',
    amenities: [],
    comments: '',
    acceptedTerms: false,
  }
}
