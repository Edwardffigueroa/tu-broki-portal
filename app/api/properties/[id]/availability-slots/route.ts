import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { addSlotSchema } from '@/shared/schemas/property'

type Params = { params: Promise<{ id: string }> }

function hhmm(value: unknown): string {
  if (typeof value !== 'string') return ''
  const match = value.match(/^([01]\d|2[0-3]):[0-5]\d/)
  return match ? value.slice(0, 5) : value
}

function slimSlot(raw: unknown) {
  if (!raw || typeof raw !== 'object') return null
  const slot = raw as Record<string, unknown>
  if (typeof slot.id !== 'string' || typeof slot.day !== 'string') return null
  return {
    id: slot.id,
    day: slot.day,
    startTime: hhmm(slot.startTime),
    endTime: hhmm(slot.endTime),
  }
}

function unwrapSlots(data: unknown) {
  if (data && typeof data === 'object' && 'slots' in data) {
    const slots = (data as { slots: unknown }).slots
    if (Array.isArray(slots)) return slots.map(slimSlot).filter((slot) => slot !== null)
  }
  if (Array.isArray(data)) return data.map(slimSlot).filter((slot) => slot !== null)
  return []
}

function unwrapCreatedSlot(data: unknown) {
  if (data && typeof data === 'object' && 'slot' in data) {
    return slimSlot((data as { slot: unknown }).slot)
  }
  return slimSlot(data)
}

function translateSlotError(status: number, body: unknown): string {
  const code =
    typeof body === 'object' && body !== null && 'error' in body
      ? String((body as { error: unknown }).error)
      : ''
  if (status === 409 || code.includes('SLOT_OVERLAP')) {
    return 'Esa franja se cruza con otra que ya tienes.'
  }
  if (code.includes('INVALID_TIME_RANGE')) {
    return 'La hora de fin tiene que ser después de la de inicio.'
  }
  return 'No pudimos guardar el horario'
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    const { accessToken } = await requirePortalUser()
    const res = await coreFetch(
      accessToken,
      `/api/properties/${encodeURIComponent(id)}/availability-slots`
    )
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)
    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    if (!res.ok) {
      return jsonFail(
        typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
          ? body.error
          : 'No pudimos cargar los horarios',
        res.status === 401 ? 401 : 502
      )
    }
    const data =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    return jsonOk(unwrapSlots(data))
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos cargar los horarios', 502)
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const { accessToken } = await requirePortalUser()
    const json = await request.json()
    const raw = json && typeof json === 'object' ? (json as Record<string, unknown>) : {}
    const parsed = addSlotSchema.safeParse({
      ...raw,
      startTime: hhmm(raw.startTime),
      endTime: hhmm(raw.endTime),
    })
    if (!parsed.success) {
      return jsonFail('Revisa el día y las horas', 400)
    }

    const res = await coreFetch(
      accessToken,
      `/api/properties/${encodeURIComponent(id)}/availability-slots`,
      { method: 'POST', body: JSON.stringify(parsed.data) }
    )
    const body = await parseCoreJson<{ success: boolean; data?: unknown; error?: string }>(res)
    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    if (!res.ok) {
      return jsonFail(translateSlotError(res.status, body), res.status === 401 ? 401 : res.status === 409 ? 409 : 400)
    }
    const data =
      typeof body === 'object' && body !== null && 'data' in body ? body.data : body
    const slot = unwrapCreatedSlot(data)
    if (!slot) return jsonFail('No pudimos guardar el horario', 502)
    return jsonOk(slot, 201)
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos guardar el horario', 502)
  }
}
