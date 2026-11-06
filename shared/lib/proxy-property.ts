import { requirePortalUser, PortalAuthError } from '@/shared/lib/portal-auth'
import { coreFetch, parseCoreJson } from '@/shared/lib/core-client'
import { jsonFail, jsonFromCore } from '@/shared/lib/api-response'

const ALLOWED = new Set([
  'contacts',
  'appointments',
  'stats',
  'documents',
  'publications',
  'staff',
  'staff/contacts',
  'bank-accounts',
  'contracts',
  'whatsapp-messages',
])

function isAllowed(path: string) {
  const clean = path.replace(/^\/+|\/+$/g, '')
  if (ALLOWED.has(clean)) return true
  const first = clean.split('/')[0]
  return (
    first === 'contacts' ||
    first === 'appointments' ||
    first === 'documents' ||
    first === 'bank-accounts' ||
    first === 'contracts' ||
    first === 'staff'
  )
}

export async function proxyPropertyPath(
  request: Request,
  propertyId: string,
  suffix: string,
  init?: RequestInit
) {
  const path = suffix.replace(/^\/+/, '')
  if (!isAllowed(path)) {
    return jsonFail('Ruta no disponible', 404)
  }
  try {
    const { accessToken } = await requirePortalUser()
    const method = init?.method ?? request.method
    const headers = new Headers(init?.headers)
    let body: BodyInit | undefined
    if (init?.body !== undefined) {
      body = init.body ?? undefined
    } else if (method !== 'GET' && method !== 'HEAD') {
      const contentType = request.headers.get('content-type') ?? ''
      if (contentType.includes('multipart/form-data')) {
        body = await request.formData()
      } else {
        const text = await request.text()
        body = text || undefined
        if (body && !headers.has('Content-Type')) {
          headers.set('Content-Type', contentType || 'application/json')
        }
      }
    }
    const res = await coreFetch(
      accessToken,
      `/api/properties/${encodeURIComponent(propertyId)}/${path}`,
      { method, headers, body }
    )
    const parsed = await parseCoreJson(res)
    if (res.status === 403) return jsonFail('No encontramos ese inmueble', 404)
    return jsonFromCore(res, parsed, 'No pudimos completar esto')
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos completar esto', 502)
  }
}

export async function proxyCorePath(request: Request, corePath: string, init?: RequestInit) {
  try {
    const { accessToken } = await requirePortalUser()
    const method = init?.method ?? request.method
    let body: BodyInit | undefined
    if (init?.body !== undefined) {
      body = init.body ?? undefined
    } else if (method !== 'GET' && method !== 'HEAD') {
      const text = await request.text()
      body = text || undefined
    }
    const res = await coreFetch(accessToken, corePath, { method, body })
    const parsed = await parseCoreJson(res)
    if (res.status === 403) return jsonFail('No tienes permiso para esto', 403)
    return jsonFromCore(res, parsed, 'No pudimos completar esto')
  } catch (e) {
    if (e instanceof PortalAuthError) return jsonFail(e.message, e.status)
    return jsonFail('No pudimos completar esto', 502)
  }
}
