/** Rutas y query params de Servicios (puro: lo usan shell, páginas y tests). */

export const INMUEBLE_PARAM = 'inmueble'

/** Agrega `?inmueble=<id>` solo si hay un inmueble concreto seleccionado. */
export function withInmueble(base: string, propertyId?: string | null) {
  if (!propertyId || propertyId === 'all') return base
  return `${base}?${INMUEBLE_PARAM}=${encodeURIComponent(propertyId)}`
}

/** `/servicios/[trackId]` es detalle; `/servicios/productos/*` son secciones del menú. */
export function isServicioDetailPath(pathname: string) {
  return /^\/servicios\/(?!productos(\/|$))[^/]+/.test(pathname)
}
