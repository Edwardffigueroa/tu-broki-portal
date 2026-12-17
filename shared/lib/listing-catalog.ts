/** Listing-free catalog (portal) — keep in sync with landing PropertyListingForm/content.json */

export const LISTING_PRICE_MAX = 99_000_000_000
export const LISTING_TEXT_MAX = 100
export const LISTING_NEIGHBORHOOD_MAX = 50
export const LISTING_AREA_MAX = 1000
export const LISTING_COMMENTS_MAX = 600
export const LISTING_PHOTOS_MAX = 10
export const LISTING_PHOTO_MAX_BYTES = 5 * 1024 * 1024

export const LISTING_COUNT_VALUES = Array.from({ length: 11 }, (_, i) => String(i))

export const LISTING_STRATUM_OPTIONS = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: 'na', label: 'N/A' },
] as const

export const LISTING_CONTRACT_OPTIONS = [
  { value: 'contrato_directo', label: 'Contrato directo' },
  { value: 'contrato_inmobiliaria', label: 'Contrato con inmobiliaria' },
] as const

export const LISTING_ADMIN_OPTIONS = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'na', label: 'No aplica' },
] as const

export const LISTING_PETS_OPTIONS = [
  { value: 'si', label: 'Sí se permiten' },
  { value: 'no', label: 'No se permiten' },
  { value: 'depende', label: 'Depende (negociable)' },
] as const

export const LISTING_AMENITIES = [
  { value: 'piscina', label: 'Piscina' },
  { value: 'gym', label: 'Gimnasio' },
  { value: 'salon_social', label: 'Salón social' },
  { value: 'zonas_verdes', label: 'Zonas verdes' },
  { value: 'parque_infantil', label: 'Parque infantil' },
  { value: 'ascensor', label: 'Ascensor' },
  { value: 'vigilancia', label: 'Vigilancia / Portería 24h' },
  { value: 'zona_bbq', label: 'Zona BBQ' },
  { value: 'lavanderia', label: 'Lavandería' },
  { value: 'deposito_basura', label: 'Depósito de basura' },
  { value: 'parqueadero_visitantes', label: 'Parqueadero de visitantes' },
  { value: 'planta_electrica', label: 'Planta eléctrica' },
] as const

export const LISTING_AMENITY_VALUES = LISTING_AMENITIES.map((item) => item.value) as [
  (typeof LISTING_AMENITIES)[number]['value'],
  ...(typeof LISTING_AMENITIES)[number]['value'][],
]

export const LISTING_TERMS_HREF =
  'https://www.tubroki.com/terminos-y-condiciones/inmuebles/publicacion-portal'

export const LISTING_PUBLISH_PATH = '/mis-inmuebles/publicar'
