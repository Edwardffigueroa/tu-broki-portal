import { z } from 'zod'
import { fichaUpdateFields } from '@/shared/schemas/property-ficha'
import {
  normalizePropertyType,
  PROPERTY_TYPE_VALUES,
} from '@/shared/lib/property-catalog-options'
import { isValidColombianPhone } from '@/shared/lib/phone'
import {
  LISTING_AMENITY_VALUES,
  LISTING_AREA_MAX,
  LISTING_COMMENTS_MAX,
  LISTING_PRICE_MAX,
  LISTING_TEXT_MAX,
} from '@/shared/lib/listing-catalog'

const optionalInt = (min: number, max: number, label: string) =>
  z
    .number({ invalid_type_error: `${label} debe ser un número` })
    .int(`${label} debe ser entero`)
    .min(min, `${label}: mínimo ${min}`)
    .max(max, `${label}: máximo ${max}`)
    .optional()

const optionalMoney = (label: string) =>
  z
    .number({ invalid_type_error: `${label} debe ser un número` })
    .int(`${label} debe ser entero`)
    .nonnegative(`${label} no puede ser negativo`)
    .max(1_000_000_000, `${label} es demasiado alto`)
    .optional()

const optionalUrl = z
  .string()
  .trim()
  .url('URL inválida')
  .optional()
  .or(z.literal(''))

const optionalEmail = z
  .string()
  .trim()
  .email('Correo inválido')
  .optional()
  .or(z.literal(''))

const optionalPhone = z
  .string()
  .trim()
  .max(30)
  .optional()
  .refine((v) => !v || isValidColombianPhone(v), {
    message: 'Celular colombiano de 10 dígitos (empieza en 3)',
  })

export const createPropertySchema = z
  .object({
    propertyType: z
      .string({ required_error: 'Elige el tipo de inmueble' })
      .trim()
      .min(1, 'Elige el tipo de inmueble')
      .max(40)
      .transform(normalizePropertyType)
      .pipe(z.enum(PROPERTY_TYPE_VALUES, { errorMap: () => ({ message: 'Tipo de inmueble no válido' }) })),
    address: z
      .string({ required_error: 'Escribe la dirección' })
      .trim()
      .min(5, 'Dirección demasiado corta')
      .max(200, 'Dirección demasiado larga'),
    city: z
      .string({ required_error: 'Escribe la ciudad' })
      .trim()
      .min(2, 'Ciudad demasiado corta')
      .max(80),
    neighborhood: z.string().trim().max(80).optional(),
    addressComplement: z.string().trim().max(120).optional(),
    bedrooms: optionalInt(0, 40, 'Alcobas'),
    bathrooms: optionalInt(0, 40, 'Baños'),
    area: z
      .number({ invalid_type_error: 'Área debe ser un número' })
      .positive('Área debe ser mayor a 0')
      .max(100_000, 'Área demasiado alta')
      .optional(),
    rentalPrice: optionalMoney('Canon'),
    adminFee: optionalMoney('Administración'),
    adminIncluded: z.boolean().optional(),
    estrato: optionalInt(0, 8, 'Estrato'),
    parkingSpaces: optionalInt(0, 40, 'Parqueaderos'),
    description: z.string().trim().max(5000, 'Descripción demasiado larga').optional(),
    showingPersonName: z.string().trim().max(120).optional(),
    visitPhone: optionalPhone,
    visitEmail: optionalEmail,
    videoLink: optionalUrl,
    tour360: optionalUrl,
    department: z.string().trim().max(80).optional().nullable(),
    country: z.string().trim().max(8).optional(),
    locationLat: z.number().min(-90).max(90).optional().nullable(),
    locationLng: z.number().min(-180).max(180).optional().nullable(),
    visitSchedule: z.record(z.array(z.string())).optional().nullable(),
    showingPerson: z.array(z.string()).optional().nullable(),
    amenities: z.array(z.string()).optional().nullable(),
    propertyFeatures: z.array(z.string()).optional().nullable(),
    petsRules: z.array(z.string()).optional().nullable(),
    includedServices: z.array(z.string()).optional().nullable(),
    propertyRegime: z.string().trim().max(80).optional().nullable(),
    accessType: z.string().trim().max(80).optional().nullable(),
    verticalAccess: z.string().trim().max(80).optional().nullable(),
    propertyUse: z.string().trim().max(80).optional().nullable(),
    propertyCondition: z.string().trim().max(80).optional().nullable(),
    officialId: z.string().trim().max(80).optional().nullable(),
    ctl: z.string().trim().max(80).optional().nullable(),
    halfBathrooms: optionalInt(0, 40, 'Medios baños'),
    floor: z.string().trim().max(40).optional().nullable(),
    floorsCount: optionalInt(1, 200, 'Pisos'),
    antiquity: optionalInt(0, 200, 'Antigüedad'),
    serviceBedrooms: optionalInt(0, 20, 'Cuartos de servicio'),
    serviceBathrooms: optionalInt(0, 20, 'Baños de servicio'),
    privateAreaM2: z.number().positive().max(100_000).optional().nullable(),
    lotAreaM2: z.number().positive().max(100_000).optional().nullable(),
    parkingUseType: z.string().trim().max(80).optional().nullable(),
    parkingType: z.string().trim().max(80).optional().nullable(),
    parkingLocation: z.string().trim().max(80).optional().nullable(),
    parkingCondition: z.string().trim().max(80).optional().nullable(),
    trashDeposit: z.boolean().optional().nullable(),
    trashDepositCount: optionalInt(0, 40, 'Depósitos'),
    trashDepositLocation: z.string().trim().max(80).optional().nullable(),
    publicServicesApprox: optionalMoney('Servicios públicos'),
    publicServicesIncluded: z.boolean().optional().nullable(),
    publicServicesBilling: z.string().trim().max(80).optional().nullable(),
    publicServicesBillingHolder: z.string().trim().max(80).optional().nullable(),
    depositConditions: z.string().trim().max(500).optional().nullable(),
    minContractMonths: optionalInt(1, 120, 'Meses de contrato'),
    contractType: z.enum(['contrato_directo', 'contrato_inmobiliaria']).optional().nullable(),
    availableDate: z.string().optional().nullable(),
    furnished: z.enum(['no', 'si', 'parcialmente']).optional().nullable(),
    maxOccupants: optionalInt(1, 40, 'Ocupantes'),
    rules: z.string().trim().max(2000).optional().nullable(),
    likedMost: z.string().trim().max(1000).optional().nullable(),
    makesSpecial: z.string().trim().max(1000).optional().nullable(),
    nearbyPlaces: z.string().trim().max(1000).optional().nullable(),
  })
  .strict()

export const createListingSchema = z
  .object({
    acceptedTerms: z.literal(true, {
      errorMap: () => ({ message: 'Debes aceptar los términos.' }),
    }),
    propertyType: z
      .string({ required_error: 'Elige el tipo de inmueble' })
      .trim()
      .min(1, 'Elige el tipo de inmueble')
      .max(40)
      .transform(normalizePropertyType)
      .pipe(
        z.enum(PROPERTY_TYPE_VALUES, { errorMap: () => ({ message: 'Tipo de inmueble no válido' }) })
      ),
    name: z.string().trim().min(1).max(200),
    address: z
      .string({ required_error: 'Escribe la dirección' })
      .trim()
      .min(5, 'Dirección demasiado corta')
      .max(LISTING_TEXT_MAX, 'Dirección demasiado larga'),
    city: z
      .string({ required_error: 'Elige la ciudad' })
      .trim()
      .min(2, 'Ciudad demasiado corta')
      .max(80),
    department: z
      .string({ required_error: 'Elige el departamento' })
      .trim()
      .min(2, 'Departamento demasiado corto')
      .max(80),
    neighborhood: z
      .string({ required_error: 'Indica el barrio o sector.' })
      .trim()
      .min(1, 'Indica el barrio o sector.')
      .max(80),
    bedrooms: z.number({ required_error: 'Este campo es obligatorio.' }).int().min(0).max(10),
    bathrooms: z.number({ required_error: 'Este campo es obligatorio.' }).int().min(0).max(10),
    parkingSpaces: z.number({ required_error: 'Este campo es obligatorio.' }).int().min(0).max(10),
    estrato: z.number().int().min(1).max(6).nullable(),
    rentalPrice: z
      .number({ required_error: 'Este campo es obligatorio.' })
      .int()
      .positive('El canon debe ser mayor a 0')
      .max(LISTING_PRICE_MAX, 'El precio no puede ser mayor a $99.000.000.000.'),
    adminIncluded: z.boolean().nullable(),
    contractType: z.enum(['contrato_directo', 'contrato_inmobiliaria'], {
      errorMap: () => ({ message: 'Este campo es obligatorio.' }),
    }),
    area: z.number().positive().max(LISTING_AREA_MAX).optional(),
    privateAreaM2: z.number().positive().max(LISTING_AREA_MAX).optional(),
    amenities: z.array(z.enum(LISTING_AMENITY_VALUES)).max(LISTING_AMENITY_VALUES.length).optional(),
    petsRules: z.array(z.enum(['si', 'no', 'depende'])).max(1).optional(),
    description: z
      .string({ required_error: 'Falta la descripción' })
      .trim()
      .min(1, 'Falta la descripción')
      .max(5000),
    comments: z.string().trim().max(LISTING_COMMENTS_MAX).optional(),
  })
  .strict()

export { fichaUpdateFields, propertyDraftSchema, linkServicePropertySchema } from '@/shared/schemas/property-ficha'

export const updatePropertySchema = createPropertySchema
  .partial()
  .merge(fichaUpdateFields)
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Envía al menos un campo para actualizar',
  })

export const reorderPhotosSchema = z.object({
  order: z.array(
    z.object({
      id: z.string().min(1),
      order: z.number().int().nonnegative(),
    })
  ).min(1, 'Orden vacío'),
})

export const patchPhotoTitleSchema = z.object({
  title: z.string().trim().max(120).nullable(),
})

export const addSlotSchema = z
  .object({
    day: z.enum(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], {
      errorMap: () => ({ message: 'Día no válido' }),
    }),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Hora de inicio inválida (HH:mm)'),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Hora de fin inválida (HH:mm)'),
  })
  .refine((d) => d.startTime < d.endTime, {
    message: 'La hora de fin tiene que ser después de la de inicio.',
    path: ['endTime'],
  })
