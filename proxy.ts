import { NextResponse, type NextRequest } from 'next/server'
import { createSupabaseMiddlewareClient } from '@/shared/lib/supabase/middleware-client'
import { isAppRoute } from '@/shared/lib/app-route-prefixes'

const AUTH_PATH = '/login'

/** Next.js 16 network boundary (formerly middleware). Runtime: Node.js. */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const { supabase, supabaseResponse } = createSupabaseMiddlewareClient(request)
  const {
    data: { user },
  } = await supabase.auth.getUser()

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
    return NextResponse.redirect(url)
  }

  if (pathname === AUTH_PATH && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/mis-inmuebles'
    return NextResponse.redirect(url)
  }

  if (isAppRoute(pathname) && !user) {
    const url = request.nextUrl.clone()
    url.pathname = AUTH_PATH
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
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
