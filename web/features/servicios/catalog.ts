export const WA_ASESOR = 'https://wa.me/573150949989'

/** Calendly for the kickoff videocall with an advisor (used when no agent is assigned yet). */
export const CALENDLY_ASESORIA_URL = 'https://calendly.com/soporte-tubroki/asesoria-tubroki'

/** wa.me link to a Colombian number (10 digits get the 57 prefix). */
export function whatsappHref(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, '')
  const intl = digits.length === 10 ? `57${digits}` : digits
  return text ? `https://wa.me/${intl}?text=${encodeURIComponent(text)}` : `https://wa.me/${intl}`
}

export function waAsesorHref(message?: string) {
  if (!message) return WA_ASESOR
  return `${WA_ASESOR}?text=${encodeURIComponent(message)}`
}

export type CatalogOffer = {
  id: string
  title: string
  subtitle: string
  icon: string
  iconTone: string
  price: string
  tag: string
  /** Aclaración corta bajo el precio (cómo se paga). */
  priceNote?: string
  /** Frase de apertura del mensaje a tu asesor cuando "contratar" no aplica (p. ej. lo gratuito). */
  waIntent?: string
  /** Experiencia embebida en la pantalla de Servicios (sin salir de la ruta). */
  inAppAction?: 'publicar-gratis'
  /** Self-service checkout in the portal (pay here instead of WhatsApp). */
  checkoutPath?: string
  featured?: boolean
}

/** Paquete completo — destacado arriba del catálogo. */
export const CATALOG_PACKAGE: CatalogOffer = {
  id: 'cat-todo-arrendar',
  title: 'Todo para arrendar',
  subtitle:
    'Paquete completo: desde la publicación hasta la firma del contrato, con un solo pago. Un experto te guía en cada fase; nunca estás solo. Tú muestras, nosotros nos encargamos del resto.',
  icon: 'home_work',
  iconTone: 'bg-secondary-fixed text-secondary',
  price: '$629.000 COP',
  tag: 'Paquete completo',
  priceNote: 'Un solo pago',
  checkoutPath: '/contratar/gestion-completa',
  featured: true,
}

/** Servicios a la carta — tarifas fijas del catálogo TuBroki. */
export const CATALOG_INDIVIDUAL: CatalogOffer[] = [
  {
    id: 'cat-publica-gratis',
    title: 'Publicar gratis en tubroki.com',
    subtitle:
      'Publica tu inmueble en el portal de TuBroki. Los interesados te contactan directo a ti, sin exclusividad ni comisión.',
    icon: 'volunteer_activism',
    iconTone: 'bg-emerald-50 text-emerald-700',
    price: 'Gratis',
    tag: 'Gratis',
    priceNote: 'Sin costo, sin exclusividad',
    waIntent: 'Hola, quiero publicar gratis mi inmueble en tubroki.com',
    inAppAction: 'publicar-gratis',
  },
  {
    id: 'cat-publicacion',
    title: 'Publicar en portales + atención a interesados',
    subtitle:
      'Anuncio multicanal y portales premium por 4 meses. Nosotros contestamos mensajes, filtramos interesados y coordinamos visitas en un solo canal; las visitas las haces tú.',
    icon: 'campaign',
    iconTone: 'bg-primary-fixed text-primary',
    price: '$499.000 COP',
    tag: 'Más pedido',
    priceNote: 'Pago único · 4 meses en portales premium',
  },
  {
    id: 'cat-estudiar-inquilino',
    title: 'Estudiar inquilino',
    subtitle:
      'Revisamos si es quien dice ser: identidad, antecedentes, listas restrictivas y documento vigente.',
    icon: 'verified_user',
    iconTone: 'bg-[#d8e2ff] text-[#004598]',
    price: '$39.000 COP',
    tag: 'Validación',
    priceNote: 'Pago único por cada inquilino',
  },
  {
    id: 'cat-asegurar-canon',
    title: 'Asegurar mi canon e inmueble',
    subtitle:
      'Recibe tu canon si el inquilino no paga, accede a reparaciones sobre tus bienes y protege tu patrimonio (póliza SURA).',
    icon: 'shield_with_house',
    iconTone: 'bg-primary-fixed text-primary',
    price: 'Póliza a SURA',
    tag: 'Póliza',
  },
  {
    id: 'cat-contrato',
    title: 'Contrato de arrendamiento',
    subtitle: 'Contrato 100% legal, auditado, con ayuda de expertos y firma digital válida.',
    icon: 'description',
    iconTone: 'bg-secondary-fixed text-secondary',
    price: '$199.000 COP',
    tag: 'Legal',
    priceNote: 'Pago único por contrato',
  },
  {
    id: 'cat-administracion',
    title: 'Administración de inmueble',
    subtitle:
      'Despreocúpate de quejas, incidentes, recordatorios de pago y el día a día con tus inquilinos (Te Cuida; se ofrece con póliza).',
    icon: 'manage_accounts',
    iconTone: 'bg-amber-50 text-amber-800',
    price: '$59.000/mes + póliza',
    tag: 'Gestión',
    priceNote: 'Mensual · solo con póliza',
  },
]

/** Mensaje de WhatsApp al asesor para una oferta (neutro: los títulos no siempre admiten "contratar"). */
export function offerWaMessage(offer: CatalogOffer, propertyLabel?: string | null) {
  const base = offer.waIntent ?? `Hola, me interesa ${offer.title}`
  return propertyLabel ? `${base} (inmueble: ${propertyLabel})` : base
}
