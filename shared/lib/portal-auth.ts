import 'server-only'
import { createSupabaseServerClient } from '@/shared/lib/supabase/server'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import type { PortalUser } from '@/shared/types/portal'
import { isProfileComplete } from '@/shared/lib/utils'

export class PortalAuthError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 403 = 401
  ) {
    super(message)
  }
}

export async function requirePortalAccessToken(): Promise<string> {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    throw new PortalAuthError('No autenticado', 401)
  }
  const {
    data: { session },
  } = await supabase.auth.getSession()
  const token = session?.access_token
  if (!token) {
    throw new PortalAuthError('No autenticado', 401)
  }
  return token
}

type CoreMe = PortalUser & { id: string }

export async function fetchCoreMe(accessToken: string): Promise<CoreMe | null> {
  const res = await coreFetch(accessToken, '/api/auth/me')
  const body = await parseCoreJson<{ success: boolean; data?: CoreMe; error?: string }>(res)
  if (!res.ok) return null
  if (typeof body === 'object' && body !== null && 'success' in body && body.success && body.data) {
    return body.data
  }
  if (typeof body === 'object' && body !== null && 'id' in body && 'email' in body) {
    return body as unknown as CoreMe
  }
  return null
}

export async function requirePortalUser(): Promise<{
  accessToken: string
  user: CoreMe
  profileComplete: boolean
}> {
  const accessToken = await requirePortalAccessToken()
  const user = await fetchCoreMe(accessToken)
  if (!user?.id) {
    throw new PortalAuthError('No encontramos tu cuenta. Vuelve a entrar.', 401)
  }
  return {
    accessToken,
    user,
    profileComplete: isProfileComplete(user),
  }
}

export function filterOwnerProperties<T extends { status?: string; businessLine?: string }>(
  items: T[]
): T[] {
  return items.filter((p) => {
    if (p.businessLine && p.businessLine !== 'Arriendos') return false
    if (p.status === 'disabled') return false
    return true
  })
}
