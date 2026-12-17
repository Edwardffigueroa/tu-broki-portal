import type { PortalUser } from '@/shared/types/portal'
import type { FichaStepId } from './ficha-steps'
import type { FichaValues } from './ficha-values'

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
  if (step === 'detalles') {
    const estrato = values.estrato === 'na' ? null : numOrNull(parseIntField(values.estrato))
    const officialId = textOrNull(values.officialId)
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
      lotAreaM2: numOrNull(parseDecimal(values.lotAreaM2)),
      bedrooms: numOrNull(parseIntField(values.bedrooms)),
      bathrooms: numOrNull(parseIntField(values.bathrooms)),
      halfBathrooms: numOrNull(parseIntField(values.halfBathrooms)),
      parkingSpaces: numOrNull(parseIntField(values.parkingSpaces)),
      estrato,
      floor: textOrNull(values.floor),
      floorsCount: numOrNull(parseIntField(values.floorsCount)),
      antiquity: numOrNull(parseIntField(values.antiquity)),
      amenities: values.amenities,
      propertyFeatures: values.propertyFeatures,
      serviceBedrooms: numOrNull(parseIntField(values.serviceBedrooms)),
      serviceBathrooms: numOrNull(parseIntField(values.serviceBathrooms)),
      parkingUseType: textOrNull(values.parkingUseType),
      parkingType: textOrNull(values.parkingType),
      parkingLocation: textOrNull(values.parkingLocation),
      parkingCondition: textOrNull(values.parkingCondition),
      trashDeposit: values.trashDeposit === 'si' ? true : values.trashDeposit === 'no' ? false : undefined,
      trashDepositCount: numOrNull(parseIntField(values.trashDepositCount)),
      trashDepositLocation: textOrNull(values.trashDepositLocation),
    }
    return updating ? cleanEntries(data) : keep(data)
  }
  if (step === 'fotos') {
    const officialId = textOrNull(values.officialId)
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
      maxOccupants: numOrNull(parseIntField(values.maxOccupants)),
      rules: textOrNull(values.rules),
      likedMost: textOrNull(values.likedMost),
      makesSpecial: textOrNull(values.makesSpecial),
      nearbyPlaces: textOrNull(values.nearbyPlaces),
      includedServices: values.includedServices,
    }
    return updating ? cleanEntries(data) : keep(data)
  }
  const showingPersonName = `${values.showingPersonFirstName} ${values.showingPersonLastName}`.trim()
  const data = {
    showingPerson: values.showingPerson,
    showingPersonName: showingPersonName || (updating ? null : undefined),
    visitPhone: textOrNull(values.visitPhone),
    visitEmail: values.visitEmail.trim(),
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
  if (values.ownerPhone.trim()) body.phone = values.ownerPhone.trim()
  if (values.documentType) body.documentType = values.documentType
  if (values.documentNumber.trim()) body.documentNumber = values.documentNumber.trim()
  const hasOwnerFields = Boolean(body.phone || body.documentType || body.documentNumber)
  return hasOwnerFields ? body : null
}
