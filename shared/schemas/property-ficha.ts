import { z } from 'zod'
import { isValidColombianPhone } from '@/shared/lib/phone'
import { normalizePropertyType, PROPERTY_TYPE_VALUES } from '@/shared/lib/property-catalog-options'

const optionalNullableInt = (min: number, max: number, label: string) =>
  z
    .number({ invalid_type_error: `${label} debe ser un número` })
    .int(`${label} debe ser entero`)
    .min(min, `${label}: mínimo ${min}`)
    .max(max, `${label}: máximo ${max}`)
    .nullable()
    .optional()

const optionalNullableMoney = (label: string) =>
  z
    .number({ invalid_type_error: `${label} debe ser un número` })
    .int(`${label} debe ser entero`)
    .nonnegative(`${label} no puede ser negativo`)
    .max(1_000_000_000, `${label} es demasiado alto`)
    .nullable()
    .optional()

const optionalUrl = z.string().trim().url('URL inválida').optional().or(z.literal('')).nullable()

const optText = (max: number) => z.string().trim().max(max).optional().nullable()

const optionalNullablePhone = z
  .string()
  .trim()
  .max(30)
  .nullable()
  .optional()
  .refine((v) => !v || isValidColombianPhone(v), {
    message: 'Celular colombiano de 10 dígitos (empieza en 3)',
  })

/** Landing ficha fields aligned with Core updatePropertySchema + clearableOnUpdate. */
export const fichaUpdateFields = z.object({
  addressComplement: optText(120),
  neighborhood: optText(80),
  department: optText(80),
  country: z.string().trim().max(2).optional(),
  locationLat: z.number().min(-90).max(90).nullable().optional(),
  locationLng: z.number().min(-180).max(180).nullable().optional(),
  bedrooms: optionalNullableInt(0, 40, 'Alcobas'),
  bathrooms: optionalNullableInt(0, 40, 'Baños'),
  area: z.number().positive('Área debe ser mayor a 0').max(100_000).nullable().optional(),
  parkingSpaces: optionalNullableInt(0, 40, 'Parqueaderos'),
  rentalPrice: optionalNullableMoney('Canon'),
  adminFee: optionalNullableMoney('Administración'),
  description: optText(5000),
  propertyRegime: optText(80),
  accessType: optText(80),
  propertyUse: optText(40),
  propertyCondition: optText(40),
  officialId: optText(80),
  ctl: optText(80),
  privateAreaM2: z.number().positive().max(100_000).nullable().optional(),
  lotAreaM2: z.number().positive().max(100_000).nullable().optional(),
  halfBathrooms: optionalNullableInt(0, 40, 'Baños medios'),
  floor: optText(20),
  floorsCount: optionalNullableInt(1, 200, 'Pisos'),
  antiquity: optionalNullableInt(0, 300, 'Antigüedad'),
  serviceBedrooms: optionalNullableInt(0, 20, 'Habitaciones de servicio'),
  serviceBathrooms: optionalNullableInt(0, 20, 'Baño de servicio'),
  parkingUseType: optText(80),
  parkingType: optText(80),
  parkingLocation: optText(80),
  parkingCondition: optText(80),
  trashDeposit: z.boolean().nullable().optional(),
  trashDepositCount: optionalNullableInt(0, 40, 'Depósitos'),
  trashDepositLocation: optText(80),
  amenities: z.array(z.string().trim().max(80)).max(40).optional(),
  propertyFeatures: z.array(z.string().trim().max(80)).max(40).optional(),
  publicServicesApprox: optionalNullableMoney('Servicios públicos'),
  publicServicesIncluded: z.boolean().optional(),
  publicServicesBilling: optText(40),
  depositConditions: optText(500),
  minContractMonths: optionalNullableInt(1, 120, 'Contrato mínimo'),
  availableDate: z.string().trim().max(40).optional().nullable(),
  furnished: z.enum(['no', 'si', 'parcialmente']).optional(),
  petsRules: z.array(z.string().trim().max(40)).max(4).optional(),
  maxOccupants: optionalNullableInt(1, 40, 'Habitantes'),
  rules: optText(2000),
  likedMost: optText(1000),
  makesSpecial: optText(1000),
  nearbyPlaces: optText(1000),
  includedServices: z.array(z.string().trim().max(40)).max(20).optional(),
  showingPerson: z.array(z.string().trim().max(40)).max(8).optional(),
  showingPersonName: optText(120),
  visitPhone: optionalNullablePhone,
  videoLink: optionalUrl,
  tour360: optionalUrl,
  visitSchedule: z.record(z.array(z.string().trim().max(20))).optional(),
  estrato: optionalNullableInt(0, 8, 'Estrato'),
})

export const propertyDraftSchema = z
  .object({
    propertyType: z
      .string()
      .trim()
      .min(1)
      .transform(normalizePropertyType)
      .pipe(z.enum(PROPERTY_TYPE_VALUES, { errorMap: () => ({ message: 'Tipo de inmueble no válido' }) })),
    address: z.string().trim().min(5).max(200),
    addressComplement: z.string().trim().min(1).max(120),
    city: z.string().trim().min(2).max(80),
    department: z.string().trim().max(80).optional(),
    neighborhood: z.string().trim().max(80).optional(),
    country: z.string().trim().max(8).optional().default('CO'),
    locationLat: z.number().finite().nullable().optional(),
    locationLng: z.number().finite().nullable().optional(),
    replace: z.boolean().optional(),
  })
  .strict()

export const linkServicePropertySchema = z.union([
  z.object({ propertyId: z.string().min(1) }).strict(),
  z.object({ propertyId: z.null() }).strict(),
])

