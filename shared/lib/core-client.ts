import 'server-only'
import { getCoreApiUrl } from '@/shared/lib/supabase/env'

export type CoreEnvelope<T> =
  | { success: true; data: T }
  | { success: false; error: string; issues?: unknown }

export async function coreFetch(
  accessToken: string,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const base = getCoreApiUrl()
  const url = path.startsWith('http') ? path : `${base}${path.startsWith('/') ? path : `/${path}`}`

  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${accessToken}`)
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  return fetch(url, {
    ...init,
    headers,
    cache: 'no-store',
  })
}

export async function parseCoreJson<T>(response: Response): Promise<T | CoreEnvelope<never>> {
  try {
    return (await response.json()) as T
  } catch {
    return { success: false, error: 'Respuesta inválida del servidor' }
  }
}
