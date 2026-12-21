import type { OwnerProperty, PortalUser } from '@/shared/types/portal'
import { normalizePropertyType } from '@/shared/lib/property-catalog-options'
import { VISIT_DAYS } from './ficha-options'
import { formatCopInput, formatPhoneInput } from './ficha-input'

export type FichaValues = {
  propertyType: string
  address: string
  addressComplement: string
  city: string
  department: string
  neighborhood: string
  locationLat: number | null
  locationLng: number | null
  propertyRegime: string
  accessType: string
  propertyUse: string
  propertyCondition: string
  description: string
  officialId: string
  area: string
  privateAreaM2: string
  lotAreaM2: string
  bedrooms: string
  bathrooms: string
  halfBathrooms: string
  parkingSpaces: string
  estrato: string
  floor: string
  floorsCount: string
  antiquity: string
  amenities: string[]
  propertyFeatures: string[]
  serviceBedrooms: string
  serviceBathrooms: string
  parkingUseType: string
  parkingType: string
  parkingLocation: string
  parkingCondition: string
  trashDeposit: string
  trashDepositCount: string
  trashDepositLocation: string
  videoLink: string
  tour360: string
  rentalPrice: string
  adminFee: string
  adminIncluded: boolean
  publicServicesApprox: string
  publicServicesIncluded: boolean
  publicServicesBilling: string
  depositConditions: string
  minContractMonths: string
  availableDate: string
  furnished: string
  petsRules: string[]
  maxOccupants: string
  rules: string
  likedMost: string
  makesSpecial: string
  nearbyPlaces: string
  includedServices: string[]
  showingPerson: string[]
  showingPersonFirstName: string
  showingPersonLastName: string
  visitPhone: string
  visitEmail: string
  visitSchedule: Record<string, string[]>
  documentType: string
  documentNumber: string
  ownerPhone: string
}

function emptySchedule(): Record<string, string[]> {
  return Object.fromEntries(VISIT_DAYS.map((day) => [day.value, []]))
}

export function emptyFichaValues(): FichaValues {
  return {
    propertyType: 'apartamento',
    address: '',
    addressComplement: '',
    city: '',
    department: '',
    neighborhood: '',
    locationLat: null,
    locationLng: null,
    propertyRegime: '',
    accessType: '',
    propertyUse: '',
    propertyCondition: '',
    description: '',
    officialId: '',
    area: '',
    privateAreaM2: '',
    lotAreaM2: '',
    bedrooms: '',
    bathrooms: '',
    halfBathrooms: '',
    parkingSpaces: '',
    estrato: '',
    floor: '',
    floorsCount: '',
    antiquity: '',
    amenities: [],
    propertyFeatures: [],
    serviceBedrooms: '',
    serviceBathrooms: '',
    parkingUseType: '',
    parkingType: '',
    parkingLocation: '',
    parkingCondition: '',
    trashDeposit: '',
    trashDepositCount: '',
    trashDepositLocation: '',
    videoLink: '',
    tour360: '',
    rentalPrice: '',
    adminFee: '',
    adminIncluded: false,
    publicServicesApprox: '',
    publicServicesIncluded: false,
    publicServicesBilling: '',
    depositConditions: '',
    minContractMonths: '',
    availableDate: '',
    furnished: '',
    petsRules: [],
    maxOccupants: '',
    rules: '',
    likedMost: '',
    makesSpecial: '',
    nearbyPlaces: '',
    includedServices: [],
    showingPerson: [],
    showingPersonFirstName: '',
    showingPersonLastName: '',
    visitPhone: '',
    visitEmail: '',
    visitSchedule: emptySchedule(),
    documentType: '',
    documentNumber: '',
    ownerPhone: '',
  }
}

function textNum(value: number | null | undefined): string {
  return value == null ? '' : String(value)
}

/** 65.5 → "65,5" so it matches what the area field lets you type. */
function decimalText(value: number | null | undefined): string {
  return value == null ? '' : String(value).replace('.', ',')
}

function splitName(full: string | null | undefined): { first: string; last: string } {
  const parts = (full ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { first: '', last: '' }
  if (parts.length === 1) return { first: parts[0]!, last: '' }
  return { first: parts[0]!, last: parts.slice(1).join(' ') }
}

const FURNISHED_FROM_CORE: Record<string, string> = {
  no: 'no',
  si: 'total',
  parcialmente: 'parcial',
  total: 'total',
  parcial: 'parcial',
}

function dateInput(value: string | null | undefined): string {
  if (!value) return ''
  return value.slice(0, 10)
}

export function fichaValuesFromSources(property: OwnerProperty | null, me: PortalUser | undefined): FichaValues {
  const base = emptyFichaValues()
  const name = splitName(property?.showingPersonName)
  const schedule = { ...base.visitSchedule, ...(property?.visitSchedule ?? {}) }
  return {
    ...base,
    propertyType: normalizePropertyType(property?.propertyType) || base.propertyType,
    address: property?.address ?? '',
    addressComplement: property?.addressComplement ?? '',
    city: property?.city === '—' ? '' : (property?.city ?? ''),
    department: property?.department ?? '',
    neighborhood: property?.neighborhood ?? '',
    locationLat: property?.locationLat ?? null,
    locationLng: property?.locationLng ?? null,
    propertyRegime: property?.propertyRegime ?? '',
    accessType: property?.accessType ?? '',
    propertyUse: property?.propertyUse ?? '',
    propertyCondition: property?.propertyCondition ?? '',
    description: property?.description ?? '',
    officialId: property?.officialId || property?.ctl || '',
    area: decimalText(property?.area),
    privateAreaM2: decimalText(property?.privateAreaM2),
    lotAreaM2: decimalText(property?.lotAreaM2),
    bedrooms: textNum(property?.bedrooms),
    bathrooms: textNum(property?.bathrooms),
    halfBathrooms: textNum(property?.halfBathrooms),
    parkingSpaces: textNum(property?.parkingSpaces),
    estrato: property?.estrato == null ? '' : String(property.estrato),
    floor: property?.floor ?? '',
    floorsCount: textNum(property?.floorsCount),
    antiquity: textNum(property?.antiquity),
    amenities: property?.amenities ?? [],
    propertyFeatures: property?.propertyFeatures ?? [],
    serviceBedrooms: textNum(property?.serviceBedrooms),
    serviceBathrooms: textNum(property?.serviceBathrooms),
    parkingUseType: property?.parkingUseType ?? '',
    parkingType: property?.parkingType ?? '',
    parkingLocation: property?.parkingLocation ?? '',
    parkingCondition: property?.parkingCondition ?? '',
    trashDeposit: property?.trashDeposit == null ? '' : property.trashDeposit ? 'si' : 'no',
    trashDepositCount: textNum(property?.trashDepositCount),
    trashDepositLocation: property?.trashDepositLocation ?? '',
    videoLink: property?.videoLink ?? '',
    tour360: property?.tour360 ?? '',
    rentalPrice: formatCopInput(textNum(property?.rentalPrice)),
    adminFee: formatCopInput(textNum(property?.adminFee)),
    adminIncluded: Boolean(property?.adminIncluded),
    publicServicesApprox: formatCopInput(textNum(property?.publicServicesApprox)),
    publicServicesIncluded: Boolean(property?.publicServicesIncluded),
    publicServicesBilling: property?.publicServicesBilling ?? '',
    depositConditions: property?.depositConditions ?? '',
    minContractMonths: textNum(property?.minContractMonths),
    availableDate: dateInput(property?.availableDate),
    furnished: property?.furnished ? (FURNISHED_FROM_CORE[property.furnished] ?? property.furnished) : '',
    petsRules: property?.petsRules ?? [],
    maxOccupants: textNum(property?.maxOccupants),
    rules: property?.rules ?? '',
    likedMost: property?.likedMost ?? '',
    makesSpecial: property?.makesSpecial ?? '',
    nearbyPlaces: property?.nearbyPlaces ?? '',
    includedServices: property?.includedServices ?? [],
    showingPerson: property?.showingPerson ?? [],
    showingPersonFirstName: name.first,
    showingPersonLastName: name.last,
    visitPhone: formatPhoneInput(property?.visitPhone ?? ''),
    visitEmail: property?.visitEmail ?? '',
    visitSchedule: schedule,
    documentType: me?.documentType ?? '',
    documentNumber: me?.documentNumber ?? '',
    ownerPhone: formatPhoneInput(me?.phone ?? ''),
  }
}
