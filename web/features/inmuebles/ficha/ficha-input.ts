/**
 * Input helpers for the property ficha: masks, quick values and which fields
 * apply to each property type. Pure functions so the schema and tests share them.
 */
import type { FichaValues } from './ficha-values'

export const FICHA_LIMITS = {
  addressMax: 200,
  complementMax: 120,
  placeMax: 80,
  descriptionMax: 5000,
  rulesMax: 2000,
  storyMax: 1000,
  depositMax: 500,
  nameMax: 60,
  areaMax: 100_000,
  roomsMax: 40,
  serviceRoomsMax: 20,
  floorsMax: 200,
  antiquityMax: 200,
  occupantsMax: 40,
  contractMonthsMax: 120,
  rentMin: 100_000,
  moneyMax: 1_000_000_000,
  availableDaysAhead: 365,
} as const

const COP = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

/** Digits only, shown with thousand dots: "2000000" → "2.000.000". */
export function formatCopInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 10)
  if (!digits) return ''
  return COP.format(Number(digits))
}

/** Whole numbers only, capped at `max`. */
export function sanitizeIntInput(raw: string, max: number): string {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  if (!digits) return ''
  return String(Math.min(Number(digits), max))
}

/** Numbers with one decimal separator (comma or dot), e.g. "65,5". */
export function sanitizeDecimalInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.,]/g, '')
  const match = cleaned.match(/^(\d{0,6})(?:[.,](\d{0,2}))?/)
  if (!match) return ''
  const [, whole = '', fraction] = match
  if (fraction === undefined) return whole
  return `${whole},${fraction}`
}

/** Colombian mobile as "300 123 4567" (max 10 digits, drops a leading +57). */
export function formatPhoneInput(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.length > 10 && digits.startsWith('57')) digits = digits.slice(2)
  digits = digits.slice(0, 10)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
}

/** Adds https:// when the owner pastes "youtube.com/…". */
export function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^[\w-]+(\.[\w-]+)+/.test(trimmed)) return `https://${trimmed}`
  return trimmed
}

/** "370 - 123456" → "370-123456"; "50c-12" → "50C-12". */
export function normalizeOfficialId(raw: string): string {
  return raw.replace(/\s+/g, '').toUpperCase()
}

/** Matrícula inmobiliaria: oficina de registro (2–3 dígitos, letra opcional) + número. */
export const OFFICIAL_ID_PATTERN = /^\d{2,3}[A-Z]?-\d{1,10}$/

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function isoDay(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayIso(now = new Date()): string {
  return isoDay(now)
}

export function addDaysIso(days: number, now = new Date()): string {
  const next = new Date(now)
  next.setDate(next.getDate() + days)
  return isoDay(next)
}

export function firstOfNextMonthIso(now = new Date()): string {
  return isoDay(new Date(now.getFullYear(), now.getMonth() + 1, 1))
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(y!, m! - 1, d!)
  return date.getFullYear() === y && date.getMonth() === m! - 1 && date.getDate() === d
}

const RESIDENTIAL = new Set(['apartamento', 'apartaestudio', 'habitacion', 'casa'])
const IN_BUILDING = new Set(['apartamento', 'apartaestudio', 'habitacion', 'oficina', 'consultorio', 'local'])
const WITH_LEVELS = new Set(['casa', 'bodega', 'local', 'oficina', 'otro'])
const WITH_LOT = new Set(['casa', 'lote', 'bodega', 'otro'])

export const BEDROOM_REQUIRED_TYPES = new Set(['apartamento', 'casa', 'habitacion'])
export const NO_BATHROOM_TYPES = new Set(['lote'])

export type FichaVisibility = {
  bedrooms: boolean
  bathrooms: boolean
  serviceRooms: boolean
  floor: boolean
  floorsCount: boolean
  lotArea: boolean
  parkingDetails: boolean
  trashDetails: boolean
  includedServices: boolean
  occupants: boolean
}

/** Which optional blocks apply. Hidden fields are cleared in the payload. */
export function fichaVisibility(values: Pick<
  FichaValues,
  'propertyType' | 'parkingSpaces' | 'trashDeposit' | 'publicServicesIncluded'
>): FichaVisibility {
  const type = values.propertyType || 'apartamento'
  const parking = Number(values.parkingSpaces || 0)
  return {
    bedrooms: type !== 'lote' && type !== 'bodega',
    bathrooms: !NO_BATHROOM_TYPES.has(type),
    serviceRooms: type === 'apartamento' || type === 'casa',
    floor: IN_BUILDING.has(type),
    floorsCount: WITH_LEVELS.has(type),
    lotArea: WITH_LOT.has(type),
    parkingDetails: Number.isFinite(parking) && parking > 0,
    trashDetails: values.trashDeposit === 'si',
    includedServices: Boolean(values.publicServicesIncluded),
    occupants: RESIDENTIAL.has(type),
  }
}

/** Cédula without dots or spaces; other documents upper-cased. */
export function normalizeDocumentNumber(raw: string, type: string): string {
  const compact = raw.replace(/[\s.]/g, '').toUpperCase()
  return type === 'CC' ? compact.replace(/\D/g, '') : compact
}
