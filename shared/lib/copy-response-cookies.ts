import type { NextResponse } from 'next/server'

/**
 * Copies `Set-Cookie` as emitted (httpOnly, secure, path, sameSite, maxAge).
 * `cookies.getAll()` + `cookies.set(name, value)` drops those flags.
 */
export function copySetCookieHeaders(from: NextResponse, to: NextResponse): void {
  const cookies =
    typeof from.headers.getSetCookie === 'function' ? from.headers.getSetCookie() : []
  for (const cookie of cookies) {
    to.headers.append('Set-Cookie', cookie)
  }
}
