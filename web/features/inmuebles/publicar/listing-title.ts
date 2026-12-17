const PROPERTY_TYPE_LABELS: Record<string, string> = {
  apartamento: 'Apartamento',
  apartaestudio: 'Apartaestudio',
  habitacion: 'Habitación',
  casa: 'Casa',
  local: 'Local',
  bodega: 'Bodega',
  lote: 'Lote',
  oficina: 'Oficina',
  consultorio: 'Consultorio',
  otro: 'Inmueble',
}

export function buildPropertyListingTitle(input: {
  propertyType: string
  neighborhood?: string | null
  city: string
}): string {
  const type = PROPERTY_TYPE_LABELS[input.propertyType.trim().toLowerCase()] ?? 'Inmueble'
  const city = input.city.trim()
  const barrio = input.neighborhood?.trim()
  if (barrio) return `${type} en arriendo en ${barrio}, ${city}`
  return `${type} en arriendo en ${city}`
}
