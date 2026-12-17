import { createBrowserClient } from '@supabase/ssr'
import { portalAuthCookieOptions } from './cookie-options'
import { getSupabaseAnonKey, getSupabaseUrl } from './env'

export function createSupabaseBrowserClient() {
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookieOptions: portalAuthCookieOptions,
  })
}
