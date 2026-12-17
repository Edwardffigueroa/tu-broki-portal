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
    country: z.string().nullable().optional(),
    locationLat: z.number().nullable().optional(),
    locationLng: z.number().nullable().optional(),
    propertyRegime: z.string().nullable().optional(),
    accessType: z.string().nullable().optional(),
    propertyUse: z.string().nullable().optional(),
    propertyCondition: z.string().nullable().optional(),
    officialId: z.string().nullable().optional(),
    ctl: z.string().nullable().optional(),
    lotAreaM2: z.number().nullable().optional(),
    halfBathrooms: z.number().nullable().optional(),
    floor: z.string().nullable().optional(),
    floorsCount: z.number().nullable().optional(),
    antiquity: z.number().nullable().optional(),
    serviceBedrooms: z.number().nullable().optional(),
    serviceBathrooms: z.number().nullable().optional(),
    parkingUseType: z.string().nullable().optional(),
    parkingType: z.string().nullable().optional(),
    parkingLocation: z.string().nullable().optional(),
    parkingCondition: z.string().nullable().optional(),
    trashDeposit: z.boolean().nullable().optional(),
    trashDepositCount: z.number().nullable().optional(),
    trashDepositLocation: z.string().nullable().optional(),
    amenities: z.array(z.string()).nullable().optional(),
    propertyFeatures: z.array(z.string()).nullable().optional(),
    publicServicesApprox: z.number().nullable().optional(),
    publicServicesIncluded: z.boolean().nullable().optional(),
    publicServicesBilling: z.string().nullable().optional(),
    depositConditions: z.string().nullable().optional(),
    minContractMonths: z.number().nullable().optional(),
    furnished: z.string().nullable().optional(),
    maxOccupants: z.number().nullable().optional(),
    rules: z.string().nullable().optional(),
    likedMost: z.string().nullable().optional(),
    makesSpecial: z.string().nullable().optional(),
    nearbyPlaces: z.string().nullable().optional(),
    includedServices: z.array(z.string()).nullable().optional(),
    showingPerson: z.array(z.string()).nullable().optional(),
    visitSchedule: z.record(z.array(z.string())).nullable().optional().catch(null),
    progress: z
      .object({
        percent: z.number(),
        blocks: z.array(
          z.object({
            id: z.string(),
            label: z.string(),
            ready: z.boolean(),
            missingHint: z.string().nullable().optional(),
            /** ops-18: the agent's review of the block in the open service. */
            review: z
              .object({
                state: z.enum(['awaiting_owner', 'submitted', 'needs_changes', 'confirmed']),
                reason: z.string().nullable(),
              })
              .nullable()
              .optional()
              .catch(null),
          })
        ),
      })
      .nullable()
      .optional()
      .catch(null),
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
  documentType?: string | null
  documentNumber?: string | null
  role?: string
}

export type PropertyFichaProgress = NonNullable<OwnerProperty['progress']>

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
