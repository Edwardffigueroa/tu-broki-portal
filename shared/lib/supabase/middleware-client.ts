import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { portalAuthCookieOptions } from './cookie-options'
import { getSupabaseAnonKey, getSupabaseUrl } from './env'

/**
 * Creates a Supabase client bound to the proxy request/response cookie jar.
 *
 * `supabaseResponse` is a getter: when the session is refreshed, `setAll`
 * replaces the response. Read it *after* `getUser()` and do not destructure
 * the object before that call, or refreshed cookies never reach the browser.
 */
export function createSupabaseMiddlewareClient(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookieOptions: portalAuthCookieOptions,
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  return {
    supabase,
    get supabaseResponse() {
      return supabaseResponse
    },
  }
}
