import type { CookieOptionsWithName } from '@supabase/ssr'

/**
 * Distinct from tu-broki-app's default `sb-<project-ref>-auth-token`.
 * Cookies are host-scoped, not port-scoped: localhost:3000 and :3001 share
 * the jar. Without a unique name, signing in/out of one app overwrites the other.
 */
export const PORTAL_AUTH_COOKIE_NAME = 'sb-tb-portal-auth-token'

export const portalAuthCookieOptions: CookieOptionsWithName = {
  name: PORTAL_AUTH_COOKIE_NAME,
}
