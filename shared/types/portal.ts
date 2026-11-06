import { z } from 'zod'

export const ownerPropertyStatusSchema = z.enum(['pending', 'active', 'rented'])

export const ownerPropertySchema = z
  .object({
    id: z.string(),
    name: z.string(),
    address: z.string(),
    addressComplement: z.string().nullable().optional(),
    city: z.string(),
    neighborhood: z.string().nullable().optional(),
    department: z.string().nullable().optional(),
    propertyType: z.string(),
    businessLine: z.literal('Arriendos'),
    bedrooms: z.number().nullable().optional(),
    bathrooms: z.number().nullable().optional(),
    area: z.number().nullable().optional(),
    privateAreaM2: z.number().nullable().optional(),
    parkingSpaces: z.number().nullable().optional(),
    estrato: z.number().nullable().optional(),
    rentalPrice: z.number().nullable().optional(),
    adminFee: z.number().nullable().optional(),
    adminIncluded: z.boolean().nullable().optional(),
    description: z.string().nullable().optional(),
    petsRules: z.array(z.string()).nullable().optional(),
    contractType: z.string().nullable().optional(),
    availableDate: z.string().nullable().optional(),
    showingPersonName: z.string().nullable().optional(),
    visitPhone: z.string().nullable().optional(),
    visitEmail: z.string().nullable().optional(),
    videoLink: z.string().nullable().optional(),
    tour360: z.string().nullable().optional(),
    status: ownerPropertyStatusSchema,
    verified: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })

export type OwnerProperty = z.infer<typeof ownerPropertySchema>

export type PortalUser = {
  id: string
  email: string
  name: string | null
  lasname: string | null
  phone: string | null
  role?: string
}

export type PortalSession = {
  email: string
  appUserId: string | null
  profileComplete: boolean
}

export type PropertyPhoto = {
  id: string
  url: string
  title: string | null
  order: number
}

export type AvailabilitySlot = {
  id: string
  day: string
  startTime: string
  endTime: string
}

export const DAY_OPTIONS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
] as const
