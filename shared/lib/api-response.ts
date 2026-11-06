import { NextResponse } from 'next/server'

export type ApiOk<T> = { success: true; data: T }
export type ApiFail = { success: false; error: string }

const NO_STORE = {
  'Cache-Control': 'no-store, max-age=0',
} as const

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data } satisfies ApiOk<T>, {
    status,
    headers: NO_STORE,
  })
}

export function jsonFail(error: string, status = 400) {
  return NextResponse.json({ success: false, error } satisfies ApiFail, {
    status,
    headers: NO_STORE,
  })
}

export function jsonFromCore<T>(
  coreResponse: Response,
  body: unknown,
  fallbackError: string
): NextResponse {
  if (coreResponse.status === 401) {
    return jsonFail('No autenticado', 401)
  }
  if (coreResponse.status === 403) {
    const err =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof (body as { error: unknown }).error === 'string'
        ? (body as { error: string }).error
        : 'No tienes permiso para esto'
    return jsonFail(err, 403)
  }
  if (coreResponse.status >= 500) {
    return jsonFail('No pudimos completar esto. Inténtalo otra vez.', 502)
  }
  if (!coreResponse.ok) {
    const err =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof (body as { error: unknown }).error === 'string'
        ? (body as { error: string }).error
        : fallbackError
    return jsonFail(err, coreResponse.status)
  }
  if (
    typeof body === 'object' &&
    body !== null &&
    'success' in body &&
    (body as { success: boolean }).success === true &&
    'data' in body
  ) {
    return NextResponse.json(body, { status: coreResponse.status })
  }
  return jsonOk(body as T, coreResponse.status)
}
