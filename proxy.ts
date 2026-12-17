import { NextResponse, type NextRequest } from 'next/server'
import { createSupabaseMiddlewareClient } from '@/shared/lib/supabase/middleware-client'
import { isAppRoute } from '@/shared/lib/app-route-prefixes'
import {
  canonicalSafeNextPath,
  canonicalServicioPathname,
} from '@/shared/lib/canonical-servicio-path'
import { copySetCookieHeaders } from '@/shared/lib/copy-response-cookies'
import { safeNextPath } from '@/shared/lib/safe-next-path'

const AUTH_PATH = '/login'

function applySafeNext(url: URL, next: string | null): boolean {
  const safe = canonicalSafeNextPath(next)
  if (!safe) return false
  const dest = new URL(safe, url.origin)
  url.pathname = dest.pathname
  url.search = dest.search
  return true
}

function redirectKeepingCookies(url: URL, source: NextResponse, status: 307 | 308 = 307) {
  const redirect = NextResponse.redirect(url, status)
  copySetCookieHeaders(source, redirect)
  return redirect
}

function loginNextFromRequest(request: NextRequest): string {
  const { pathname } = request.nextUrl
  const canonical = canonicalServicioPathname(pathname) ?? pathname
  const raw = `${canonical}${request.nextUrl.search}`
  return canonicalSafeNextPath(raw) ?? safeNextPath(raw) ?? '/mis-inmuebles'
}

/** Next.js 16 network boundary (formerly middleware). Runtime: Node.js. */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sb = createSupabaseMiddlewareClient(request)
  const {
    data: { user },
  } = await sb.supabase.auth.getUser()
  const supabaseResponse = sb.supabaseResponse

  const canonical = canonicalServicioPathname(pathname)
  if (canonical) {
    const url = request.nextUrl.clone()
    url.pathname = canonical
    return redirectKeepingCookies(url, supabaseResponse, 308)
  }

  // BFF APIs: deny by default when there is no session (auth routes still validate inside).
  if (pathname.startsWith('/api/')) {
    if (!user) {
      return NextResponse.json({ success: false, error: 'No autenticado' }, { status: 401 })
    }
    return supabaseResponse
  }

  if (pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = user ? '/mis-inmuebles' : AUTH_PATH
    return redirectKeepingCookies(url, supabaseResponse)
  }

  if (pathname === AUTH_PATH && user) {
    const url = request.nextUrl.clone()
    if (!applySafeNext(url, request.nextUrl.searchParams.get('next'))) {
      url.pathname = '/mis-inmuebles'
      url.search = ''
    }
    return redirectKeepingCookies(url, supabaseResponse)
  }

  if (isAppRoute(pathname) && !user) {
    const url = request.nextUrl.clone()
    url.pathname = AUTH_PATH
    url.search = ''
    url.searchParams.set('next', loginNextFromRequest(request))
    return redirectKeepingCookies(url, supabaseResponse)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Skip static assets and image optimization.
     * Keep session refresh on app + API routes.
     */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
