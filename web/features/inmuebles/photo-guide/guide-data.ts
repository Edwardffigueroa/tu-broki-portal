/**
 * Guía fotográfica por tipo de inmueble (traída de la landing, que va a desaparecer).
 * Fotos de ejemplo en /public/photo-guide-examples.
 */
export type PropertyTypeKey =
  | 'apartamento'
  | 'casa'
  | 'oficina'
  | 'local'
  | 'bodega'
  | 'lote'

export const PROPERTY_TYPES: { key: PropertyTypeKey; label: string }[] = [
  { key: 'apartamento', label: 'Apartamento' },
  { key: 'casa', label: 'Casa' },
  { key: 'oficina', label: 'Oficina' },
  { key: 'local', label: 'Local' },
  { key: 'bodega', label: 'Bodega' },
  { key: 'lote', label: 'Lote' },
]

type ZoneDef = {
  key: string
  label: string
  types: PropertyTypeKey[]
}

/** Zonas informativas por tipo (fijas + representativas de dinámicas). */
export const GUIDE_ZONES: ZoneDef[] = [
  { key: 'fachada', label: 'Fachada', types: ['apartamento', 'casa', 'local', 'bodega', 'oficina'] },
  { key: 'sala', label: 'Sala', types: ['apartamento', 'casa'] },
  { key: 'comedor', label: 'Comedor', types: ['apartamento', 'casa'] },
  { key: 'cocina', label: 'Cocina', types: ['apartamento', 'casa', 'oficina'] },
  { key: 'alcoba-principal', label: 'Alcoba principal', types: ['apartamento', 'casa'] },
  { key: 'alcoba', label: 'Alcoba', types: ['apartamento', 'casa'] },
  { key: 'closet', label: 'Closet', types: ['apartamento', 'casa'] },
  { key: 'bano', label: 'Baño', types: ['apartamento', 'casa', 'local', 'bodega', 'oficina'] },
  { key: 'bano-social', label: 'Baño social', types: ['apartamento', 'casa'] },
  { key: 'balcon', label: 'Balcón / Terraza', types: ['apartamento'] },
  { key: 'patio', label: 'Patio', types: ['apartamento', 'casa'] },
  { key: 'lavanderia', label: 'Zona de lavandería', types: ['apartamento', 'casa'] },
  { key: 'garaje', label: 'Garaje', types: ['apartamento', 'casa'] },
  { key: 'estudio-tv', label: 'Estudio / Zona de TV', types: ['apartamento', 'casa'] },
  { key: 'comunes', label: 'Zonas comunes', types: ['apartamento', 'casa'] },
  { key: 'parqueadero', label: 'Parqueadero', types: ['local', 'bodega', 'oficina'] },
  { key: 'local-seccion', label: 'Área de venta', types: ['local'] },
  { key: 'local-deposito', label: 'Depósito interno', types: ['local'] },
  { key: 'bodega-zona', label: 'Zona de almacenamiento', types: ['bodega'] },
  { key: 'bodega-cargue', label: 'Zona de cargue', types: ['bodega'] },
  { key: 'oficina-recepcion', label: 'Recepción', types: ['oficina'] },
  { key: 'oficina-trabajo', label: 'Área de trabajo', types: ['oficina'] },
  { key: 'juntas', label: 'Sala de juntas', types: ['oficina'] },
  { key: 'lote-vista', label: 'Vista general', types: ['lote'] },
  { key: 'lote-linderos', label: 'Linderos', types: ['lote'] },
  { key: 'lote-acceso', label: 'Acceso vial', types: ['lote'] },
]

type Tips = { do: string[]; dont: string[] }

const DEFAULT_TIPS: Tips = {
  do: [
    'Espacio ordenado y despejado',
    'Buena luz (natural de día o luces encendidas)',
    'Foto horizontal desde el punto más amplio',
  ],
  dont: [
    'Desorden, cables o basura a la vista',
    'Foto oscura, borrosa o muy cerrada',
    'Personas u objetos que tapen el espacio',
  ],
}

export const ZONE_TIPS: Record<string, Tips> = {
  fachada: {
    do: ['Edificio o casa completo, con buena luz de día', 'Entrada principal visible y despejada'],
    dont: ['Ángulo torcido o foto muy de cerca', 'Autos o basura bloqueando la fachada'],
  },
  sala: {
    do: ['Espacio ordenado, luces encendidas', 'Foto desde la esquina mostrando el ambiente completo'],
    dont: ['Ropa, juguetes o cables a la vista', 'Foto oscura o muy cerrada'],
  },
  comedor: {
    do: ['Mesa despejada, sillas alineadas', 'Se ve el comedor completo con buena luz'],
    dont: ['Platos o manteles manchados a la vista', 'Ángulo que corta la mesa'],
  },
  cocina: {
    do: ['Mesones despejados, loza guardada', 'Luces encendidas, se ve el espacio completo'],
    dont: ['Platos sucios o bolsas sobre el mesón', 'Puertas de muebles abiertas'],
  },
  'alcoba-principal': {
    do: ['Cama tendida, piso despejado', 'Cortinas abiertas, luz natural'],
    dont: ['Ropa tirada o cama sin hacer', 'Foto desde la puerta sin abrir del todo'],
  },
  alcoba: {
    do: ['Cama tendida, piso despejado', 'Se ve la alcoba completa'],
    dont: ['Ropa o cajas amontonadas', 'Foto oscura o muy cerrada'],
  },
  closet: {
    do: ['Puertas abiertas, interior ordenado', 'Buena iluminación'],
    dont: ['Ropa amontonada o cajas bloqueando', 'Foto oscura'],
  },
  bano: {
    do: ['Espejo limpio, toallas ordenadas', 'Tapa del sanitario bajada, luces encendidas'],
    dont: ['Productos de aseo desordenados', 'Cortina de baño cerrada u oscura'],
  },
  'bano-social': {
    do: ['Espacio limpio y despejado', 'Luces encendidas'],
    dont: ['Toallas o papel tirado', 'Foto oscura'],
  },
  balcon: {
    do: ['Espacio despejado, vista clara', 'Foto de día con buena luz'],
    dont: ['Ropa tendida o trastes afuera', 'Foto nocturna o borrosa'],
  },
  patio: {
    do: ['Área despejada, piso limpio', 'Foto de día mostrando el patio completo'],
    dont: ['Basura o herramientas tiradas', 'Foto oscura'],
  },
  lavanderia: {
    do: ['Zona ordenada, máquinas visibles', 'Buena luz'],
    dont: ['Ropa amontonada en el piso', 'Foto muy cerrada'],
  },
  garaje: {
    do: ['Espacio del cupo bien visible', 'Sin obstáculos en el área'],
    dont: ['Otros autos bloqueando', 'Foto muy oscura'],
  },
  'estudio-tv': {
    do: ['Escritorio o TV ordenados', 'Se ve el rincón completo'],
    dont: ['Cables a la vista o desorden', 'Foto oscura'],
  },
  comunes: {
    do: ['Zonas comunes despejadas y con buena luz', 'Muestra lo atractivo del conjunto'],
    dont: ['Áreas en mantenimiento o cerradas', 'Fotos borrosas'],
  },
  parqueadero: {
    do: ['Espacio del cupo bien visible', 'Sin obstáculos en el área'],
    dont: ['Otros autos bloqueando el cupo', 'Foto muy oscura o confusa'],
  },
  'local-seccion': {
    do: [
      'Despejado, sin mercancía ni cajas amontonadas en el piso',
      'Luces encendidas, foto desde la entrada',
    ],
    dont: ['Cajas o exhibidores bloqueando el paso', 'Personas o cables visibles'],
  },
  'local-deposito': {
    do: ['Estantes ordenados, pasillo despejado', 'Luz encendida'],
    dont: ['Mercancía apilada sin orden', 'Foto oscura'],
  },
  'bodega-zona': {
    do: ['Estantes ordenados, pasillo despejado', 'Luz encendida, se ve el espacio completo'],
    dont: ['Mercancía apilada bloqueando el acceso', 'Foto oscura o muy de lejos'],
  },
  'bodega-cargue': {
    do: ['Acceso despejado para camiones', 'Puerta de acceso completamente visible'],
    dont: ['Vehículos ajenos bloqueando', 'Basura o escombros en la entrada'],
  },
  'oficina-recepcion': {
    do: ['Recepción ordenada, sillas acomodadas', 'Buena luz y vista del ingreso'],
    dont: ['Papeles o cajas a la vista', 'Foto oscura'],
  },
  'oficina-trabajo': {
    do: ['Escritorio despejado, silla acomodada', 'Foto desde la puerta con el espacio completo'],
    dont: ['Papeles o cajas amontonadas', 'Persona en el puesto'],
  },
  juntas: {
    do: ['Mesa despejada, sillas alineadas', 'Foto desde la esquina mostrando la sala'],
    dont: ['Vasos o papeles a la vista', 'Sillas descuadradas'],
  },
  'lote-vista': {
    do: ['Foto amplia del lote con buena luz de día', 'Se entiende la forma y el tamaño'],
    dont: ['Fotos borrosas o muy de lejos', 'Ángulo que no deja ver el terreno'],
  },
  'lote-linderos': {
    do: ['Foto de cada esquina o límite visible', 'Mojones o cercas si existen'],
    dont: ['Límites no identificables', 'Fotos borrosas'],
  },
  'lote-acceso': {
    do: ['Acceso vial claramente visible', 'Entrada despejada'],
    dont: ['Acceso bloqueado o poco identificable', 'Fotos borrosas'],
  },
}

/** Image catalog: zone → ok/bad → variant by property type or default */
const IMAGE_CATALOG: Record<
  string,
  { ok: Record<string, string>; bad: Record<string, string> }
> = {
  fachada: {
    ok: {
      apartamento: '/photo-guide-examples/fachada-ok-apartamento.jpg',
      casa: '/photo-guide-examples/fachada-ok-casa.jpg',
      oficina: '/photo-guide-examples/fachada-ok-oficina.jpg',
      bodega: '/photo-guide-examples/fachada-ok-bodega.jpg',
      local: '/photo-guide-examples/fachada-ok-local.jpg',
      default: '/photo-guide-examples/fachada-ok-apartamento.jpg',
    },
    bad: {
      apartamento: '/photo-guide-examples/fachada-bad-apartamento.jpg',
      casa: '/photo-guide-examples/fachada-bad-casa.jpg',
      oficina: '/photo-guide-examples/fachada-bad-oficina.jpg',
      bodega: '/photo-guide-examples/fachada-bad-bodega.jpg',
      local: '/photo-guide-examples/fachada-bad-local.jpg',
      default: '/photo-guide-examples/fachada-bad-apartamento.jpg',
    },
  },
  sala: {
    ok: { default: '/photo-guide-examples/sala-ok.jpg' },
    bad: { default: '/photo-guide-examples/sala-bad.jpg' },
  },
  comedor: {
    ok: { default: '/photo-guide-examples/comedor-ok.jpg' },
    bad: { default: '/photo-guide-examples/comedor-bad.jpg' },
  },
  cocina: {
    ok: {
      default: '/photo-guide-examples/cocina-ok-default.jpg',
      oficina: '/photo-guide-examples/cocina-ok-oficina.jpg',
    },
    bad: {
      default: '/photo-guide-examples/cocina-bad-default.jpg',
      oficina: '/photo-guide-examples/cocina-bad-oficina.jpg',
    },
  },
  'alcoba-principal': {
    ok: { default: '/photo-guide-examples/alcoba-principal-ok.jpg' },
    bad: { default: '/photo-guide-examples/alcoba-principal-bad.jpg' },
  },
  alcoba: {
    ok: { default: '/photo-guide-examples/alcoba-ok.jpg' },
    bad: { default: '/photo-guide-examples/alcoba-bad.jpg' },
  },
  closet: {
    ok: { default: '/photo-guide-examples/closet-ok.jpg' },
    bad: { default: '/photo-guide-examples/closet-bad.jpg' },
  },
  bano: {
    ok: {
      default: '/photo-guide-examples/bano-ok-default.jpg',
      oficina: '/photo-guide-examples/bano-ok-oficina.jpg',
    },
    bad: {
      default: '/photo-guide-examples/bano-bad-default.jpg',
      oficina: '/photo-guide-examples/bano-bad-oficina.jpg',
    },
  },
  'bano-social': {
    ok: { default: '/photo-guide-examples/bano-social-ok.jpg' },
    bad: { default: '/photo-guide-examples/bano-social-bad.jpg' },
  },
  balcon: {
    ok: { default: '/photo-guide-examples/balcon-ok.jpg' },
    bad: { default: '/photo-guide-examples/balcon-bad.jpg' },
  },
  patio: {
    ok: { default: '/photo-guide-examples/patio-ok.jpg' },
    bad: { default: '/photo-guide-examples/patio-bad.jpg' },
  },
  lavanderia: {
    ok: { default: '/photo-guide-examples/lavanderia-ok.jpg' },
    bad: { default: '/photo-guide-examples/lavanderia-bad.jpg' },
  },
  garaje: {
    ok: { default: '/photo-guide-examples/garaje-ok.jpg' },
    bad: { default: '/photo-guide-examples/garaje-bad.jpg' },
  },
  'estudio-tv': {
    ok: { default: '/photo-guide-examples/estudio-tv-ok.jpg' },
    bad: { default: '/photo-guide-examples/estudio-tv-bad.jpg' },
  },
  comunes: {
    ok: { default: '/photo-guide-examples/comunes-ok.jpg' },
    bad: { default: '/photo-guide-examples/comunes-bad.jpg' },
  },
  parqueadero: {
    ok: { default: '/photo-guide-examples/parqueadero-ok.jpg' },
    bad: { default: '/photo-guide-examples/parqueadero-bad.jpg' },
  },
  'local-seccion': {
    ok: { default: '/photo-guide-examples/local-seccion-ok.jpg' },
    bad: { default: '/photo-guide-examples/local-seccion-bad.jpg' },
  },
  'local-deposito': {
    ok: { default: '/photo-guide-examples/local-seccion-ok.jpg' },
    bad: { default: '/photo-guide-examples/local-seccion-bad.jpg' },
  },
  'bodega-zona': {
    ok: { default: '/photo-guide-examples/bodega-zona-ok.jpg' },
    bad: { default: '/photo-guide-examples/bodega-zona-bad.jpg' },
  },
  'bodega-cargue': {
    ok: { default: '/photo-guide-examples/bodega-zona-ok.jpg' },
    bad: { default: '/photo-guide-examples/bodega-zona-bad.jpg' },
  },
  'oficina-recepcion': {
    ok: { default: '/photo-guide-examples/oficina-recepcion-ok.jpg' },
    bad: { default: '/photo-guide-examples/oficina-recepcion-bad.jpg' },
  },
  'oficina-trabajo': {
    ok: { default: '/photo-guide-examples/oficina-trabajo-ok.jpg' },
    bad: { default: '/photo-guide-examples/oficina-trabajo-bad.jpg' },
  },
  juntas: {
    ok: { default: '/photo-guide-examples/juntas-ok.jpg' },
    bad: { default: '/photo-guide-examples/juntas-bad.jpg' },
  },
  'lote-vista': {
    ok: { default: '/photo-guide-examples/lote-vista-ok.jpg' },
    bad: { default: '/photo-guide-examples/lote-vista-bad.jpg' },
  },
  'lote-linderos': {
    ok: { default: '/photo-guide-examples/lote-vista-ok.jpg' },
    bad: { default: '/photo-guide-examples/lote-vista-bad.jpg' },
  },
  'lote-acceso': {
    ok: { default: '/photo-guide-examples/lote-vista-ok.jpg' },
    bad: { default: '/photo-guide-examples/lote-vista-bad.jpg' },
  },
}

function pickVariant(
  variants: Record<string, string> | undefined,
  propertyType: PropertyTypeKey
): string | undefined {
  if (!variants) return undefined
  return variants[propertyType] || variants.default || Object.values(variants)[0]
}

export type ResolvedGuideZone = {
  key: string
  label: string
  ok?: string
  bad?: string
  tips: Tips
}

export function zonesForPropertyType(type: PropertyTypeKey): ResolvedGuideZone[] {
  return GUIDE_ZONES.filter((z) => z.types.includes(type)).map((z) => {
    const catalog = IMAGE_CATALOG[z.key]
    return {
      key: z.key,
      label: z.label,
      ok: pickVariant(catalog?.ok, type),
      bad: pickVariant(catalog?.bad, type),
      tips: ZONE_TIPS[z.key] || DEFAULT_TIPS,
    }
  })
}

export function isPropertyTypeKey(value: unknown): value is PropertyTypeKey {
  return (
    typeof value === 'string' &&
    PROPERTY_TYPES.some((t) => t.key === value)
  )
}

export const INTRO_RULES = [
  'Ordena y despeja cada espacio: cero ropa tendida, platos sucios o cables a la vista.',
  'Abre cortinas y enciende luces; prioriza luz natural de día.',
  'Fotografía desde la esquina de la puerta o el punto más amplio del cuarto.',
  'Mantén el celular en horizontal (apaisado) y a la altura del pecho.',
  'Toca la pantalla para enfocar. Si sale borrosa, repítela.',
]

/** Portal types that the guide does not have map to the closest one. */
const GUIDE_TYPE_FOR: Record<string, PropertyTypeKey> = {
  apartaestudio: 'apartamento',
  habitacion: 'apartamento',
  consultorio: 'oficina',
  otro: 'apartamento',
}

export function guideTypeFor(propertyType: string | null | undefined): PropertyTypeKey {
  if (isPropertyTypeKey(propertyType)) return propertyType
  return GUIDE_TYPE_FOR[propertyType ?? ''] ?? 'apartamento'
}
