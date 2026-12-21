import type { OwnerTeCuidaDetail } from '@/web/features/te-cuida/types'

export type TeCuidaDetailResult =
  | { kind: 'ok'; data: OwnerTeCuidaDetail }
  | { kind: 'not_found' }
  | { kind: 'error'; message: string }

const GENERIC_ERROR = 'No pudimos cargar tu administración. Inténtalo otra vez.'

function isDetail(value: unknown): value is OwnerTeCuidaDetail {
  if (!value || typeof value !== 'object') return false
  const row = value as Record<string, unknown>
  const admin = row.administration as Record<string, unknown> | undefined
  return Boolean(admin && typeof admin.id === 'string' && row.property && row.contract && row.policy)
}

function errorText(body: unknown): string | null {
  if (body && typeof body === 'object' && typeof (body as { error?: unknown }).error === 'string') {
    return (body as { error: string }).error
  }
  return null
}

const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : [])

/**
 * `apiRequest` drops the HTTP status, so this fetch is its own:
 * 404 → `not_found` (no retry), anything else that fails → `error` (with «Reintentar»).
 */
export async function fetchTeCuidaDetail(
  propertyId: string,
  adminId: string,
): Promise<TeCuidaDetailResult> {
  let res: Response
  try {
    res = await fetch(
      `/api/properties/${encodeURIComponent(propertyId)}/te-cuida/${encodeURIComponent(adminId)}`,
      { credentials: 'include', headers: { Accept: 'application/json' } },
    )
  } catch {
    return { kind: 'error', message: 'No pudimos conectar. Revisa tu red e inténtalo otra vez.' }
  }
  if (res.status === 404) return { kind: 'not_found' }
  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    body = null
  }
  if (!res.ok) return { kind: 'error', message: errorText(body) ?? GENERIC_ERROR }
  const data = (body as { success?: boolean; data?: unknown } | null)?.data
  if (!(body as { success?: boolean } | null)?.success || !isDetail(data)) {
    return { kind: 'error', message: GENERIC_ERROR }
  }
  return {
    kind: 'ok',
    data: {
      ...data,
      fees: list(data.fees),
      rent: list<OwnerTeCuidaDetail['rent'][number]>(data.rent).map((cycle) => ({
        ...cycle,
        reminders: list(cycle.reminders),
      })),
      milestones: list(data.milestones),
      incidents: list(data.incidents),
      timeline: list(data.timeline),
    },
  }
}
