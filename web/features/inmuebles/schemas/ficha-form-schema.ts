import { z } from 'zod'
import { PROPERTY_TYPE_VALUES } from '@/shared/lib/property-catalog-options'
import { isValidColombianPhone } from '@/shared/lib/phone'
import { parseCopMoney, parseDecimal } from '@/web/features/inmuebles/ficha/ficha-payload'
import {
  BEDROOM_REQUIRED_TYPES,
  FICHA_LIMITS as L,
  OFFICIAL_ID_PATTERN,
  addDaysIso,
  fichaVisibility,
  isIsoDate,
  normalizeDocumentNumber,
  normalizeOfficialId,
} from '@/web/features/inmuebles/ficha/ficha-input'
import type { FichaStepId } from '@/web/features/inmuebles/ficha/ficha-steps'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

export type FichaIssue = { path: string; message: string }

export type FichaStepContext = {
  photoCount?: number
  requirePhotos?: boolean
  /** Fixed "today" for tests (YYYY-MM-DD). */
  today?: Date
}

type Ctx = z.RefinementCtx

const nonempty = (message: string) => z.string().trim().min(1, message)
const maxText = (max: number, label: string) =>
  z.string().trim().max(max, `${label}: máximo ${max.toLocaleString('es-CO')} caracteres`)

const NAME_PATTERN = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function add(ctx: Ctx, path: string, message: string) {
  ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message })
}

/** Whole number in [min, max]; empty allowed unless `required`. */
function checkInt(
  ctx: Ctx,
  path: string,
  raw: string,
  opts: { label: string; min: number; max: number; required?: boolean }
) {
  const value = raw.trim()
  if (!value) {
    if (opts.required) add(ctx, path, `Indica ${opts.label}`)
    return
  }
  if (!/^\d+$/.test(value)) {
    add(ctx, path, `Usa solo números enteros en ${opts.label}`)
    return
  }
  const parsed = Number(value)
  if (parsed < opts.min) add(ctx, path, `${capital(opts.label)}: mínimo ${opts.min}`)
  else if (parsed > opts.max) add(ctx, path, `${capital(opts.label)}: máximo ${opts.max}`)
}

function checkMoney(
  ctx: Ctx,
  path: string,
  raw: string,
  opts: { label: string; min?: number; required?: boolean }
): number | undefined {
  if (!raw.trim()) {
    if (opts.required) add(ctx, path, `Escribe ${opts.label}`)
    return undefined
  }
  const parsed = parseCopMoney(raw)
  if (parsed == null) {
    add(ctx, path, `Escribe ${opts.label} solo con números`)
    return undefined
  }
  const min = opts.min ?? 0
  if (parsed < min) {
    add(ctx, path, `${capital(opts.label)}: mínimo $${min.toLocaleString('es-CO')}`)
    return undefined
  }
  if (parsed > L.moneyMax) {
    add(ctx, path, `${capital(opts.label)} es demasiado alto`)
    return undefined
  }
  return parsed
}

function capital(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.')
  } catch {
    return false
  }
}

const optionalHttpUrl = z
  .string()
  .trim()
  .refine((value) => !value || isHttpUrl(value), 'Pega un enlace completo, por ejemplo https://youtu.be/…')

const officialIdField = z
  .string()
  .trim()
  .refine(
    (value) => !value || OFFICIAL_ID_PATTERN.test(normalizeOfficialId(value)),
    'La matrícula va así: 370-123456 (oficina de registro, guion y número)'
  )

export const tipoStepSchema = z.object({
  propertyType: z
    .string()
    .refine((value) => PROPERTY_TYPE_VALUES.includes(value), 'Elige el tipo de inmueble'),
})

export const ubicacionStepSchema = z.object({
  address: nonempty('Escribe la dirección completa')
    .max(L.addressMax, 'La dirección es demasiado larga')
    .refine((value) => value.length >= 6 && /\d/.test(value), {
      message: 'Escribe la dirección con número, por ejemplo Cra 43A # 1-50',
    }),
  addressComplement: nonempty('Escribe el complemento: apartamento, torre, interior o local.').max(
    L.complementMax,
    'El complemento es demasiado largo'
  ),
  city: nonempty('Elige la ciudad').max(L.placeMax, 'Ciudad demasiado larga'),
  department: nonempty('Elige el departamento').max(L.placeMax, 'Departamento demasiado largo'),
  neighborhood: nonempty('Escribe el barrio o sector').max(L.placeMax, 'Barrio demasiado largo'),
})

type DetallesInput = Pick<
  FichaValues,
  | 'propertyType'
  | 'propertyRegime'
  | 'accessType'
  | 'propertyUse'
  | 'propertyCondition'
  | 'description'
  | 'officialId'
  | 'area'
  | 'privateAreaM2'
  | 'lotAreaM2'
  | 'bedrooms'
  | 'bathrooms'
  | 'halfBathrooms'
  | 'parkingSpaces'
  | 'estrato'
  | 'floor'
  | 'floorsCount'
  | 'antiquity'
  | 'serviceBedrooms'
  | 'serviceBathrooms'
  | 'trashDeposit'
  | 'trashDepositCount'
  | 'publicServicesIncluded'
>

function checkArea(ctx: Ctx, path: string, raw: string, label: string, required: boolean): number | undefined {
  if (!raw.trim()) {
    if (required) add(ctx, path, `Escribe ${label}`)
    return undefined
  }
  const parsed = parseDecimal(raw)
  if (parsed == null || parsed <= 0) {
    add(ctx, path, `${capital(label)} debe ser mayor a 0`)
    return undefined
  }
  if (parsed > L.areaMax) {
    add(ctx, path, `${capital(label)} es demasiado alta`)
    return undefined
  }
  return parsed
}

export const detallesStepSchema = z
  .object({
    propertyType: z.string(),
    propertyRegime: nonempty('Elige el régimen del inmueble'),
    accessType: nonempty('Elige el tipo de acceso'),
    propertyUse: nonempty('Elige el uso del inmueble'),
    propertyCondition: nonempty('Elige el estado del inmueble'),
    description: maxText(L.descriptionMax, 'La descripción'),
    officialId: officialIdField,
    estrato: z.string(),
    floor: maxText(40, 'El piso'),
  })
  .passthrough()
  .superRefine((raw, ctx) => {
    const values = raw as unknown as DetallesInput
    const type = values.propertyType || 'apartamento'
    const show = fichaVisibility({ ...values, publicServicesIncluded: false })

    const built = checkArea(ctx, 'area', values.area, 'el área construida', true)
    const privateArea = checkArea(ctx, 'privateAreaM2', values.privateAreaM2, 'el área privada', false)
    if (built != null && privateArea != null && privateArea > built) {
      add(ctx, 'privateAreaM2', 'El área privada no puede ser mayor que el área construida')
    }
    if (show.lotArea) checkArea(ctx, 'lotAreaM2', values.lotAreaM2, 'el área del lote', false)

    if (show.bedrooms) {
      const required = BEDROOM_REQUIRED_TYPES.has(type)
      checkInt(ctx, 'bedrooms', values.bedrooms, {
        label: 'las habitaciones',
        min: required ? 1 : 0,
        max: L.roomsMax,
        required,
      })
    }
    if (show.bathrooms) {
      checkInt(ctx, 'bathrooms', values.bathrooms, { label: 'los baños', min: 1, max: L.roomsMax, required: true })
    }
    checkInt(ctx, 'halfBathrooms', values.halfBathrooms, { label: 'los baños medios', min: 0, max: L.roomsMax })
    checkInt(ctx, 'parkingSpaces', values.parkingSpaces, { label: 'los parqueaderos', min: 0, max: L.roomsMax })
    if (show.floorsCount) {
      checkInt(ctx, 'floorsCount', values.floorsCount, { label: 'los niveles', min: 1, max: L.floorsMax })
    }
    checkInt(ctx, 'antiquity', values.antiquity, { label: 'la antigüedad', min: 0, max: L.antiquityMax })
    if (show.serviceRooms) {
      checkInt(ctx, 'serviceBedrooms', values.serviceBedrooms, {
        label: 'las habitaciones de servicio',
        min: 0,
        max: L.serviceRoomsMax,
      })
      checkInt(ctx, 'serviceBathrooms', values.serviceBathrooms, {
        label: 'los baños de servicio',
        min: 0,
        max: L.serviceRoomsMax,
      })
    }
    if (show.trashDetails) {
      checkInt(ctx, 'trashDepositCount', values.trashDepositCount, {
        label: 'el número de depósitos',
        min: 1,
        max: L.roomsMax,
        required: true,
      })
    }
  })

export const fotosStepSchema = z.object({
  videoLink: optionalHttpUrl,
  tour360: optionalHttpUrl,
  officialId: officialIdField,
})

type FinancierosInput = Pick<
  FichaValues,
  | 'propertyType'
  | 'rentalPrice'
  | 'adminFee'
  | 'adminIncluded'
  | 'publicServicesApprox'
  | 'publicServicesIncluded'
  | 'includedServices'
  | 'depositConditions'
  | 'minContractMonths'
  | 'availableDate'
  | 'maxOccupants'
  | 'rules'
  | 'likedMost'
  | 'makesSpecial'
  | 'nearbyPlaces'
>

function financierosSchema(today: Date) {
  return z
    .object({
      rules: maxText(L.rulesMax, 'Las normas'),
      likedMost: maxText(L.storyMax, 'Esta respuesta'),
      makesSpecial: maxText(L.storyMax, 'Esta respuesta'),
      nearbyPlaces: maxText(L.storyMax, 'Esta respuesta'),
      depositConditions: maxText(L.depositMax, 'El depósito'),
    })
    .passthrough()
    .superRefine((raw, ctx) => {
      const values = raw as unknown as FinancierosInput
      const rent = checkMoney(ctx, 'rentalPrice', values.rentalPrice, {
        label: 'el canon',
        min: L.rentMin,
        required: true,
      })
      const admin = checkMoney(ctx, 'adminFee', values.adminFee, { label: 'la administración' })
      if (rent != null && admin != null && values.adminIncluded && admin >= rent) {
        add(ctx, 'adminFee', 'Si la administración va incluida, debe ser menor que el canon')
      }
      checkMoney(ctx, 'publicServicesApprox', values.publicServicesApprox, { label: 'los servicios públicos' })
      if (values.publicServicesIncluded && (values.includedServices ?? []).length === 0) {
        add(ctx, 'includedServices', 'Marca qué servicios van incluidos en el canon')
      }
      checkInt(ctx, 'minContractMonths', values.minContractMonths, {
        label: 'el contrato mínimo',
        min: 1,
        max: L.contractMonthsMax,
        required: true,
      })
      const date = values.availableDate.trim()
      if (!date) add(ctx, 'availableDate', 'Elige desde cuándo está disponible')
      else if (!isIsoDate(date)) add(ctx, 'availableDate', 'Elige una fecha válida')
      else if (date > addDaysIso(L.availableDaysAhead, today)) {
        add(ctx, 'availableDate', 'Elige una fecha dentro del próximo año')
      }
      if (fichaVisibility({ ...values, parkingSpaces: '', trashDeposit: '' }).occupants) {
        checkInt(ctx, 'maxOccupants', values.maxOccupants, { label: 'el máximo de habitantes', min: 1, max: L.occupantsMax })
      }
    })
}

const DOCUMENT_PATTERNS: Record<string, { pattern: RegExp; message: string }> = {
  CC: { pattern: /^\d{5,10}$/, message: 'La cédula lleva entre 5 y 10 números, sin puntos' },
  CE: { pattern: /^[A-Z0-9]{5,12}$/, message: 'La cédula de extranjería lleva entre 5 y 12 caracteres' },
  NIT: { pattern: /^\d{9,10}(-\d)?$/, message: 'El NIT va así: 900123456-7' },
  PASAPORTE: { pattern: /^[A-Z0-9]{5,15}$/, message: 'El pasaporte lleva entre 5 y 15 letras o números' },
}

const nameField = (label: string) =>
  nonempty(`Escribe el ${label}`)
    .refine((value) => value.trim().length >= 2, `El ${label} es muy corto`)
    .refine((value) => value.trim().length <= L.nameMax, `El ${label} es demasiado largo`)
    .refine((value) => NAME_PATTERN.test(value.trim()), `Usa solo letras en el ${label}`)

export const propietarioStepSchema = z
  .object({
    showingPerson: z.array(z.string()).min(1, 'Elige quién muestra el inmueble'),
    showingPersonFirstName: nameField('nombre'),
    showingPersonLastName: nameField('apellido'),
    visitPhone: z
      .string()
      .refine((value) => isValidColombianPhone(value), 'Celular colombiano de 10 dígitos (empieza en 3)'),
    visitEmail: z.string().trim().regex(EMAIL_PATTERN, 'Escribe un correo válido, por ejemplo nombre@correo.com'),
    visitSchedule: z
      .record(z.array(z.string()))
      .refine((schedule) => Object.values(schedule).some((day) => day.length > 0), {
        message: 'Elige al menos un horario de visita',
      }),
    ownerPhone: z.string(),
    documentType: z.string(),
    documentNumber: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.ownerPhone.trim() && !isValidColombianPhone(values.ownerPhone)) {
      add(ctx, 'ownerPhone', 'Tu celular debe tener 10 dígitos y empezar en 3')
    }
    const number = values.documentNumber.trim()
    if (number && !values.documentType) {
      add(ctx, 'documentType', 'Elige el tipo de documento')
    }
    if (values.documentType && number) {
      const rule = DOCUMENT_PATTERNS[values.documentType]
      if (rule && !rule.pattern.test(normalizeDocumentNumber(number, values.documentType))) {
        add(ctx, 'documentNumber', rule.message)
      }
    }
  })

function schemaFor(step: FichaStepId, today: Date) {
  if (step === 'tipo') return tipoStepSchema
  if (step === 'ubicacion') return ubicacionStepSchema
  if (step === 'detalles') return detallesStepSchema
  if (step === 'fotos') return fotosStepSchema
  if (step === 'financieros') return financierosSchema(today)
  return propietarioStepSchema
}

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
  if (step === 'fotos') {
    return { videoLink: values.videoLink, tour360: values.tour360, officialId: values.officialId ?? '' }
  }
  if (step === 'propietario') {
    return {
      showingPerson: values.showingPerson ?? [],
      showingPersonFirstName: values.showingPersonFirstName ?? '',
      showingPersonLastName: values.showingPersonLastName ?? '',
      visitPhone: values.visitPhone ?? '',
      visitEmail: values.visitEmail ?? '',
      visitSchedule: values.visitSchedule ?? {},
      ownerPhone: values.ownerPhone ?? '',
      documentType: values.documentType ?? '',
      documentNumber: values.documentNumber ?? '',
    }
  }
  // detalles / financieros read many fields; pass everything with string defaults.
  return { ...values, propertyType: values.propertyType ?? 'apartamento' }
}

function issuesFromZod(error: z.ZodError): FichaIssue[] {
  const seen = new Set<string>()
  const out: FichaIssue[] = []
  for (const issue of error.issues) {
    const path = String(issue.path[0] ?? '')
    if (seen.has(path)) continue
    seen.add(path)
    out.push({ path, message: issue.message })
  }
  return out
}

export function issuesForStep(step: FichaStepId, values: FichaValues, ctx: FichaStepContext = {}): FichaIssue[] {
  const parsed = schemaFor(step, ctx.today ?? new Date()).safeParse(pickForStep(step, values))
  const out = parsed.success ? [] : issuesFromZod(parsed.error)
  if (step === 'fotos' && ctx.requirePhotos && (ctx.photoCount ?? 0) < 1) {
    out.push({ path: 'images', message: 'Sube al menos una foto para seguir' })
  }
  return out
}

export function stepLooksComplete(step: FichaStepId, values: FichaValues, photoCount = 0): boolean {
  return issuesForStep(step, values, { photoCount, requirePhotos: true }).length === 0
}
