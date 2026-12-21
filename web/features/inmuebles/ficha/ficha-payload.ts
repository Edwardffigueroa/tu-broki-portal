import type { PortalUser } from '@/shared/types/portal'
import type { FichaStepId } from './ficha-steps'
import type { FichaValues } from './ficha-values'
import { fichaVisibility, normalizeDocumentNumber, normalizeOfficialId } from './ficha-input'

export function parseCopMoney(value: string): number | undefined {
  const cleaned = value.replace(/[\s$]/g, '')
  if (!cleaned) return undefined
  const integerPart = cleaned.includes(',') ? cleaned.split(',')[0]! : cleaned
  const digits = integerPart.replace(/\./g, '')
  if (!/^\d+$/.test(digits)) return undefined
  const parsed = Number(digits)
  return Number.isSafeInteger(parsed) ? parsed : undefined
}

export function parseDecimal(value: string): number | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const dots = (trimmed.match(/\./g) ?? []).length
  const normalized = trimmed.includes(',')
    ? trimmed.replace(/\./g, '').replace(',', '.')
    : dots > 1
      ? trimmed.replace(/\./g, '')
      : trimmed
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : undefined
}

export function parseIntField(value: string): number | undefined {
  const parsed = parseDecimal(value)
  return parsed == null ? undefined : Math.round(parsed)
}

function availableDateIso(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}T12:00:00-05:00`).toISOString()
  }
  return trimmed
}

const FURNISHED_CORE: Record<string, string> = {
  no: 'no',
  si: 'si',
  parcialmente: 'parcialmente',
  parcial: 'parcialmente',
  total: 'si',
}

function keep(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === '') continue
    out[key] = value
  }
  return out
}

function cleanEntries(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined) continue
    out[key] = value
  }
  return out
}

export function draftPayload(values: FichaValues, opts?: { replace?: boolean }) {
  return {
    propertyType: values.propertyType,
    address: values.address.trim(),
    addressComplement: values.addressComplement.trim(),
    city: values.city.trim(),
    ...(values.department.trim() ? { department: values.department.trim() } : {}),
    ...(values.neighborhood.trim() ? { neighborhood: values.neighborhood.trim() } : {}),
    country: 'CO',
    ...(values.locationLat != null ? { locationLat: values.locationLat } : {}),
    ...(values.locationLng != null ? { locationLng: values.locationLng } : {}),
    ...(opts?.replace ? { replace: true } : {}),
  }
}

export function standaloneCreatePayload(values: FichaValues) {
  return {
    propertyType: values.propertyType,
    address: values.address.trim(),
    city: values.city.trim(),
    neighborhood: values.neighborhood.trim() || undefined,
    addressComplement: values.addressComplement.trim() || undefined,
  }
}

export function payloadForStep(
  step: FichaStepId,
  values: FichaValues,
  mode: 'create' | 'update' = 'update',
): Record<string, unknown> {
  const updating = mode === 'update'
  const textOrNull = (raw: string) => {
    const trimmed = raw.trim()
    return trimmed || (updating ? null : undefined)
  }
  const numOrNull = (parsed: number | undefined) => parsed ?? (updating ? null : undefined)

  if (step === 'tipo') return { propertyType: values.propertyType }
  if (step === 'ubicacion') {
    const data = {
      propertyType: values.propertyType,
      address: values.address.trim(),
      addressComplement: textOrNull(values.addressComplement),
      city: values.city.trim(),
      department: textOrNull(values.department),
      neighborhood: textOrNull(values.neighborhood),
      country: 'CO',
      locationLat: values.locationLat,
      locationLng: values.locationLng,
    }
    return updating ? cleanEntries(data) : keep(data)
  }
  const show = fichaVisibility(values)
  /** Fields hidden for this type (or by a "no" answer) are cleared, not left stale. */
  const shown = <T,>(visible: boolean, value: T): T | null | undefined =>
    visible ? value : updating ? null : undefined
  const officialIdRaw = values.officialId.trim() ? normalizeOfficialId(values.officialId) : ''

  if (step === 'detalles') {
    const estrato = values.estrato === 'na' ? null : numOrNull(parseIntField(values.estrato))
    const officialId = textOrNull(officialIdRaw)
    const data = {
      propertyRegime: textOrNull(values.propertyRegime),
      accessType: textOrNull(values.accessType),
      propertyUse: textOrNull(values.propertyUse),
      propertyCondition: textOrNull(values.propertyCondition),
      description: textOrNull(values.description),
      officialId,
      ctl: officialId,
      area: numOrNull(parseDecimal(values.area)),
      privateAreaM2: numOrNull(parseDecimal(values.privateAreaM2)),
      lotAreaM2: shown(show.lotArea, numOrNull(parseDecimal(values.lotAreaM2))),
      bedrooms: shown(show.bedrooms, numOrNull(parseIntField(values.bedrooms))),
      bathrooms: shown(show.bathrooms, numOrNull(parseIntField(values.bathrooms))),
      halfBathrooms: numOrNull(parseIntField(values.halfBathrooms)),
      parkingSpaces: numOrNull(parseIntField(values.parkingSpaces)),
      estrato,
      floor: shown(show.floor, textOrNull(values.floor)),
      floorsCount: shown(show.floorsCount, numOrNull(parseIntField(values.floorsCount))),
      antiquity: numOrNull(parseIntField(values.antiquity)),
      amenities: values.amenities,
      propertyFeatures: values.propertyFeatures,
      serviceBedrooms: shown(show.serviceRooms, numOrNull(parseIntField(values.serviceBedrooms))),
      serviceBathrooms: shown(show.serviceRooms, numOrNull(parseIntField(values.serviceBathrooms))),
      parkingUseType: shown(show.parkingDetails, textOrNull(values.parkingUseType)),
      parkingType: shown(show.parkingDetails, textOrNull(values.parkingType)),
      parkingLocation: shown(show.parkingDetails, textOrNull(values.parkingLocation)),
      parkingCondition: shown(show.parkingDetails, textOrNull(values.parkingCondition)),
      trashDeposit: values.trashDeposit === 'si' ? true : values.trashDeposit === 'no' ? false : undefined,
      trashDepositCount: shown(show.trashDetails, numOrNull(parseIntField(values.trashDepositCount))),
      trashDepositLocation: shown(show.trashDetails, textOrNull(values.trashDepositLocation)),
    }
    return updating ? cleanEntries(data) : keep(data)
  }
  if (step === 'fotos') {
    const officialId = textOrNull(officialIdRaw)
    const data = {
      officialId,
      ctl: officialId,
      videoLink: textOrNull(values.videoLink),
      tour360: textOrNull(values.tour360),
    }
    return updating ? cleanEntries(data) : keep(data)
  }
  if (step === 'financieros') {
    const data = {
      rentalPrice: numOrNull(parseCopMoney(values.rentalPrice)),
      adminFee: numOrNull(parseCopMoney(values.adminFee)),
      adminIncluded: values.adminIncluded,
      publicServicesApprox: numOrNull(parseCopMoney(values.publicServicesApprox)),
      publicServicesIncluded: values.publicServicesIncluded,
      publicServicesBilling: textOrNull(values.publicServicesBilling),
      depositConditions: textOrNull(values.depositConditions),
      minContractMonths: numOrNull(parseIntField(values.minContractMonths)),
      availableDate: availableDateIso(values.availableDate) ?? (updating ? null : undefined),
      furnished: (FURNISHED_CORE[values.furnished] ?? values.furnished) || undefined,
      petsRules: values.petsRules,
      maxOccupants: shown(show.occupants, numOrNull(parseIntField(values.maxOccupants))),
      rules: textOrNull(values.rules),
      likedMost: textOrNull(values.likedMost),
      makesSpecial: textOrNull(values.makesSpecial),
      nearbyPlaces: textOrNull(values.nearbyPlaces),
      includedServices: show.includedServices ? values.includedServices : [],
    }
    return updating ? cleanEntries(data) : keep(data)
  }
  const showingPersonName = `${values.showingPersonFirstName} ${values.showingPersonLastName}`.trim()
  const data = {
    showingPerson: values.showingPerson,
    showingPersonName: showingPersonName || (updating ? null : undefined),
    visitPhone: textOrNull(values.visitPhone.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '')),
    visitEmail: values.visitEmail.trim().toLowerCase(),
    visitSchedule: values.visitSchedule,
  }
  return updating ? cleanEntries(data) : keep(data)
}

/** Collects non-empty fields from steps filled before location draft creation. */
export function extraCreatePayload(values: FichaValues): Record<string, unknown> {
  const combined: Record<string, unknown> = {
    ...payloadForStep('detalles', values, 'create'),
    ...payloadForStep('fotos', values, 'create'),
    ...payloadForStep('financieros', values, 'create'),
    ...payloadForStep('propietario', values, 'create'),
  }
  const nonEmpty: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(combined)) {
    if (value === undefined || value === '' || value === false) continue
    if (Array.isArray(value) && value.length === 0) continue
    if (
      key === 'visitSchedule' &&
      typeof value === 'object' &&
      value !== null &&
      !Object.values(value as Record<string, string[]>).some((slots) => slots.length > 0)
    ) {
      continue
    }
    nonEmpty[key] = value
  }
  return nonEmpty
}

export function profilePatchFromFicha(values: FichaValues, me: PortalUser | undefined) {
  const body: {
    name?: string
    lasname?: string
    phone?: string
    documentType?: string | null
    documentNumber?: string | null
  } = {}
  if (me?.name && me.name !== '.') body.name = me.name
  if (me?.lasname && me.lasname !== '.') body.lasname = me.lasname
  const ownerDigits = values.ownerPhone.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '')
  if (ownerDigits) body.phone = ownerDigits
  if (values.documentType) body.documentType = values.documentType
  const documentNumber = normalizeDocumentNumber(values.documentNumber, values.documentType)
  if (documentNumber) body.documentNumber = documentNumber
  const hasOwnerFields = Boolean(body.phone || body.documentType || body.documentNumber)
  return hasOwnerFields ? body : null
}

/** Form fields each step saves. Used to save only the steps the owner changed. */
export const FICHA_STEP_FIELDS: Record<FichaStepId, (keyof FichaValues)[]> = {
  tipo: ['propertyType'],
  ubicacion: ['address', 'addressComplement', 'city', 'department', 'neighborhood', 'locationLat', 'locationLng'],
  detalles: [
    'propertyRegime', 'accessType', 'propertyUse', 'propertyCondition', 'description', 'area', 'privateAreaM2',
    'lotAreaM2', 'bedrooms', 'bathrooms', 'halfBathrooms', 'parkingSpaces', 'estrato', 'floor', 'floorsCount',
    'antiquity', 'amenities', 'propertyFeatures', 'serviceBedrooms', 'serviceBathrooms', 'parkingUseType',
    'parkingType', 'parkingLocation', 'parkingCondition', 'trashDeposit', 'trashDepositCount', 'trashDepositLocation',
  ],
  fotos: ['officialId', 'videoLink', 'tour360'],
  financieros: [
    'rentalPrice', 'adminFee', 'adminIncluded', 'publicServicesApprox', 'publicServicesIncluded',
    'publicServicesBilling', 'depositConditions', 'minContractMonths', 'availableDate', 'furnished', 'petsRules',
    'maxOccupants', 'rules', 'likedMost', 'makesSpecial', 'nearbyPlaces', 'includedServices',
  ],
  propietario: [
    'showingPerson', 'showingPersonFirstName', 'showingPersonLastName', 'visitPhone', 'visitEmail', 'visitSchedule',
    'documentType', 'documentNumber', 'ownerPhone',
  ],
}

/** Steps with at least one changed field, in wizard order. */
export function dirtyFichaSteps(dirty: Partial<Record<keyof FichaValues, unknown>>): FichaStepId[] {
  const changed = new Set(Object.keys(dirty).filter((key) => Boolean(dirty[key as keyof FichaValues])))
  return (Object.keys(FICHA_STEP_FIELDS) as FichaStepId[]).filter((step) =>
    FICHA_STEP_FIELDS[step].some((field) => changed.has(field))
  )
}

/** One PUT body for several steps. "fotos" and "detalles" both send officialId; the value is the same. */
export function payloadForSteps(steps: FichaStepId[], values: FichaValues): Record<string, unknown> {
  return Object.assign({}, ...steps.map((step) => payloadForStep(step, values, 'update')))
}
