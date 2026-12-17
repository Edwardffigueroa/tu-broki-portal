import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { createListingSchema } from '@/shared/schemas/property'
import { parseOwnerProperty } from '@/shared/lib/owner-property-mapper'

export async function POST(request: Request) {
  try {
    const { accessToken, user } = await requirePortalUser()
    const json: unknown = await request.json()
    const parsed = createListingSchema.safeParse(json)
    if (!parsed.success) {
      return jsonFail('Revisa los datos del inmueble. Falta algo obligatorio.', 400)
    }

    const listing = parsed.data
    const showingPersonName = `${user.name ?? ''} ${user.lasname ?? ''}`.trim()

    const payload: Record<string, unknown> = {
      userId: user.id,
      name: listing.name,
      businessLine: 'Arriendos',
      status: 'pending',
      publicAddress: true,
      country: 'CO',
      propertyType: listing.propertyType,
      address: listing.address,
      city: listing.city,
      department: listing.department,
      neighborhood: listing.neighborhood,
      bedrooms: listing.bedrooms,
      bathrooms: listing.bathrooms,
      parkingSpaces: listing.parkingSpaces,
      rentalPrice: listing.rentalPrice,
      contractType: listing.contractType,
      description: listing.description,
      showingPersonName: showingPersonName || undefined,
      visitPhone: user.phone?.trim() || undefined,
      visitEmail: user.email?.trim() || undefined,
    }

    if (listing.estrato != null) payload.estrato = listing.estrato
    if (listing.adminIncluded != null) payload.adminIncluded = listing.adminIncluded
    if (listing.area != null) payload.area = listing.area
    if (listing.privateAreaM2 != null) payload.privateAreaM2 = listing.privateAreaM2
    if (listing.amenities?.length) payload.amenities = listing.amenities
    if (listing.petsRules?.length) payload.petsRules = listing.petsRules

    const res = await coreFetch(accessToken, '/api/properties', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)

    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos publicar el inmueble',
        res.status === 401 ? 401 : 400
      )
    }

    const raw =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    const property = parseOwnerProperty(raw)
    if (!property) {
      return jsonFail('Respuesta inesperada del servidor', 502)
    }
    return jsonOk(property, 201)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos publicar el inmueble', 502)
  }
}
