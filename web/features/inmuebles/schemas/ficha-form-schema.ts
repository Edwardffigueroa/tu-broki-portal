import { z } from 'zod'
import { PROPERTY_TYPE_VALUES } from '@/shared/lib/property-catalog-options'
import { isValidColombianPhone } from '@/shared/lib/phone'
import { parseCopMoney, parseDecimal, parseIntField } from '@/web/features/inmuebles/ficha/ficha-payload'
import type { FichaStepId } from '@/web/features/inmuebles/ficha/ficha-steps'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

export type FichaIssue = { path: string; message: string }

export type FichaStepContext = {
  photoCount?: number
  requirePhotos?: boolean
}

const RESIDENTIAL_BEDROOM_TYPES = new Set(['apartamento', 'casa', 'habitacion'])
const NO_BATHROOM_REQUIRED_TYPES = new Set(['lote'])

const nonempty = (message: string) => z.string().trim().min(1, message)

const positiveDecimal = (label: string) =>
  z.string().refine((value) => {
    const parsed = parseDecimal(value)
    return parsed != null && parsed > 0
  }, `${label} debe ser mayor a 0`)

const positiveInt = (label: string) =>
  z.string().refine((value) => {
    const parsed = parseIntField(value)
    return parsed != null && parsed > 0
  }, `${label} debe ser mayor a 0`)

const positiveMoney = (label: string) =>
  z.string().refine((value) => {
    const parsed = parseCopMoney(value)
    return parsed != null && parsed > 0
  }, `${label} debe ser mayor a 0`)

const optionalHttpUrl = z
  .string()
  .trim()
  .refine((value) => {
    if (!value) return true
    try {
      const url = new URL(value)
      return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
      return false
    }
  }, 'Usa un enlace http o https')

export const tipoStepSchema = z.object({
  propertyType: z
    .string()
    .refine((value) => PROPERTY_TYPE_VALUES.includes(value), 'Elige el tipo de inmueble'),
})

export const ubicacionStepSchema = z.object({
  address: nonempty('Escribe la dirección completa').refine((value) => value.length >= 5, {
    message: 'Escribe la dirección completa',
  }),
  addressComplement: nonempty('Escribe el complemento: apartamento, torre, interior o local.'),
  city: nonempty('Escribe la ciudad'),
  department: nonempty('Escribe el departamento'),
  neighborhood: nonempty('Escribe el barrio o sector'),
})

export const detallesStepSchema = z
  .object({
    propertyType: z.string().optional(),
    propertyRegime: nonempty('Elige el régimen del inmueble'),
    accessType: nonempty('Elige el tipo de acceso'),
    propertyUse: nonempty('Elige el uso del inmueble'),
    propertyCondition: nonempty('Elige el estado del inmueble'),
    area: positiveDecimal('El área construida'),
    bedrooms: z.string(),
    bathrooms: z.string(),
  })
  .superRefine((values, ctx) => {
    const type = values.propertyType ?? 'apartamento'
    if (RESIDENTIAL_BEDROOM_TYPES.has(type)) {
      const beds = parseIntField(values.bedrooms)
      if (beds == null || beds <= 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['bedrooms'], message: 'Las habitaciones debe ser mayor a 0' })
      }
    }
    if (!NO_BATHROOM_REQUIRED_TYPES.has(type)) {
      const baths = parseIntField(values.bathrooms)
      if (baths == null || baths <= 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['bathrooms'], message: 'Los baños debe ser mayor a 0' })
      }
    }
  })

export const fotosStepSchema = z.object({
  videoLink: optionalHttpUrl,
  tour360: optionalHttpUrl,
})

export const financierosStepSchema = z.object({
  rentalPrice: positiveMoney('El canon'),
  minContractMonths: positiveInt('El contrato mínimo'),
  availableDate: nonempty('Elige la fecha de disponibilidad'),
})

export const propietarioStepSchema = z
  .object({
    showingPerson: z.array(z.string()).min(1, 'Elige quién muestra el inmueble'),
    showingPersonFirstName: nonempty('Escribe el nombre'),
    showingPersonLastName: nonempty('Escribe el apellido'),
    visitPhone: z
      .string()
      .refine((value) => isValidColombianPhone(value), 'Celular colombiano de 10 dígitos (empieza en 3)'),
    visitEmail: z
      .string()
      .trim()
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Escribe un correo válido'),
    visitSchedule: z
      .record(z.array(z.string()))
      .refine((schedule) => Object.values(schedule).some((day) => day.length > 0), {
        message: 'Elige al menos un horario de visita',
      }),
    ownerPhone: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.ownerPhone.trim() && !isValidColombianPhone(values.ownerPhone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ownerPhone'],
        message: 'Tu celular debe tener 10 dígitos y empezar en 3',
      })
    }
  })

const STEP_SCHEMAS = {
  tipo: tipoStepSchema,
  ubicacion: ubicacionStepSchema,
  detalles: detallesStepSchema,
  fotos: fotosStepSchema,
  financieros: financierosStepSchema,
  propietario: propietarioStepSchema,
} as const

function pickForStep(step: FichaStepId, values: FichaValues): unknown {
  if (step === 'tipo') return { propertyType: values.propertyType ?? '' }
  if (step === 'ubicacion') {
    return {
      address: values.address,
      addressComplement: values.addressComplement,
      city: values.city,
      department: values.department,
      neighborhood: values.neighborhood,
    }
  }
  if (step === 'detalles') {
    return {
      propertyType: values.propertyType,
      propertyRegime: values.propertyRegime,
      accessType: values.accessType,
      propertyUse: values.propertyUse,
      propertyCondition: values.propertyCondition,
      area: values.area,
      bedrooms: values.bedrooms,
      bathrooms: values.bathrooms,
    }
  }
  if (step === 'fotos') return { videoLink: values.videoLink, tour360: values.tour360 }
  if (step === 'financieros') {
    return {
      rentalPrice: values.rentalPrice,
      minContractMonths: values.minContractMonths,
      availableDate: values.availableDate,
    }
  }
  return {
    showingPerson: values.showingPerson ?? [],
    showingPersonFirstName: values.showingPersonFirstName ?? '',
    showingPersonLastName: values.showingPersonLastName ?? '',
    visitPhone: values.visitPhone ?? '',
    visitEmail: values.visitEmail ?? '',
    visitSchedule: values.visitSchedule ?? {},
    ownerPhone: values.ownerPhone ?? '',
  }
}

function issuesFromZod(error: z.ZodError): FichaIssue[] {
  return error.issues.map((issue) => ({
    path: String(issue.path[0] ?? ''),
    message: issue.message,
  }))
}

export function issuesForStep(step: FichaStepId, values: FichaValues, ctx: FichaStepContext = {}): FichaIssue[] {
  const parsed = STEP_SCHEMAS[step].safeParse(pickForStep(step, values))
  const out = parsed.success ? [] : issuesFromZod(parsed.error)
  if (step === 'fotos' && ctx.requirePhotos && (ctx.photoCount ?? 0) < 1) {
    out.push({ path: 'images', message: 'Sube al menos una foto para seguir' })
  }
  return out
}

export function stepLooksComplete(step: FichaStepId, values: FichaValues, photoCount = 0): boolean {
  return issuesForStep(step, values, { photoCount, requirePhotos: true }).length === 0
}
