import { safeSignHref } from '@/web/features/te-cuida/present'

export type TeCuidaSignLinkResult =
  | { kind: 'url'; url: string }
  | { kind: 'signed' }
  | { kind: 'error'; message: string }

const GENERIC_ERROR = 'No pudimos abrir la firma. Inténtalo otra vez o escríbele a tu asesor.'

/** ops-23: asks for a fresh signing link of your Te Cuida authorization. */
export async function fetchTeCuidaSignLink(propertyId: string, adminId: string): Promise<TeCuidaSignLinkResult> {
  let res: Response
  try {
    res = await fetch(
      `/api/properties/${encodeURIComponent(propertyId)}/te-cuida/${encodeURIComponent(adminId)}/sign-link`,
      { method: 'POST', credentials: 'include', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: '{}' },
    )
  } catch {
    return { kind: 'error', message: 'No pudimos conectar. Revisa tu red e inténtalo otra vez.' }
  }
  let body: { success?: boolean; data?: { url?: unknown; signed?: unknown }; error?: unknown } | null = null
  try {
    body = await res.json()
  } catch {
    body = null
  }
  if (!res.ok || !body?.success) {
    return { kind: 'error', message: typeof body?.error === 'string' ? body.error : GENERIC_ERROR }
  }
  if (body.data?.signed === true) return { kind: 'signed' }
  const url = safeSignHref(typeof body.data?.url === 'string' ? body.data.url : null)
  return url ? { kind: 'url', url } : { kind: 'error', message: GENERIC_ERROR }
}
