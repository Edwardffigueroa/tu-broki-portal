/** Authenticated app surfaces — used by `proxy.ts` and tests. */
export const APP_PREFIXES = [
  '/cuenta',
  '/mis-inmuebles',
  '/servicios',
  '/finanzas',
  '/expert',
  /** Self-service checkout (portal-contratacion-autogestionada). */
  '/contratar',
] as const

export function isAppRoute(pathname: string) {
  return APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}
