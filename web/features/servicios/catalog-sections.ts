import { CATALOG_INDIVIDUAL, CATALOG_PACKAGE, type CatalogOffer } from './catalog'
import { withInmueble } from './paths'

export const SECTIONS_BASE_PATH = '/servicios/productos'

export type CatalogSectionSlug =
  | 'publicaciones'
  | 'estudio-inquilinos'
  | 'contratos'
  | 'proteccion'
  | 'administracion'
  | 'gestion-completa'

export type CatalogSection = {
  slug: CatalogSectionSlug
  title: string
  /** Cómo se nombra lo contratado en el mensaje de sección vacía ("Todavía no tienes …"). */
  emptyNoun: string
  icon: string
  iconTone: string
  /** Explicación corta: de qué trata el producto. */
  summary: string
  /** Lo que importa saber antes de contratar (con números reales). */
  points: string[]
  offers: CatalogOffer[]
  /** Se destaca en el menú como el servicio estrella. */
  premium?: boolean
}

/** Falla fuerte si un id no existe: una sección sin ofertas se vería rota y pasaría desapercibida. */
function pickOffers(ids: string[]): CatalogOffer[] {
  return ids.map((id) => {
    const offer =
      id === CATALOG_PACKAGE.id ? CATALOG_PACKAGE : CATALOG_INDIVIDUAL.find((item) => item.id === id)
    if (!offer) throw new Error(`catalog-sections: oferta desconocida "${id}"`)
    return offer
  })
}

export const CATALOG_SECTIONS: readonly CatalogSection[] = [
  {
    slug: 'publicaciones',
    title: 'Publicaciones en portales',
    emptyNoun: 'publicaciones en portales',
    icon: 'campaign',
    iconTone: 'bg-primary-fixed text-primary',
    summary:
      'Haz que tu inmueble lo vea quien está buscando. Publica gratis en tubroki.com o llega a más portales y deja que nosotros atendamos a los interesados. Sin exclusividad y sin comisión.',
    points: [],
    offers: pickOffers(['cat-publica-gratis', 'cat-publicacion']),
  },
  {
    slug: 'estudio-inquilinos',
    title: 'Estudio de inquilinos',
    emptyNoun: 'estudios de inquilinos',
    icon: 'verified_user',
    iconTone: 'bg-[#d8e2ff] text-[#004598]',
    summary:
      'Antes de firmar, revisa a quién vas a recibir: identidad, listas restrictivas, antecedentes y procesos judiciales, con un Reporte de Confianza de 1 a 10.',
    points: [
      'Necesitamos la autorización firmada de la persona a estudiar.',
    ],
    offers: pickOffers(['cat-estudiar-inquilino']),
  },
  {
    slug: 'contratos',
    title: 'Crear contratos',
    emptyNoun: 'contratos creados con TuBroki',
    icon: 'description',
    iconTone: 'bg-secondary-fixed text-secondary',
    summary:
      'Contrato de arrendamiento listo para firmar, sobre plantillas TuBroki (vivienda o comercial, con o sin deudor solidario), con 2 ajustes y firma digital con PDF firmado.',
    points: [
      'Contrato 100% legal, auditado y con ayuda de expertos.',
    ],
    offers: pickOffers(['cat-contrato']),
  },
  {
    slug: 'proteccion',
    title: 'Protege tu canon y patrimonio',
    emptyNoun: 'una póliza de arrendamiento',
    icon: 'shield_with_house',
    iconTone: 'bg-primary-fixed text-primary',
    summary:
      'La póliza de arrendamiento SURA te respalda si el inquilino deja de pagar: recibes tu canon, y tienes acceso a reparaciones sobre tus bienes. Es lo que te permite arrendar con tranquilidad.',
    points: [
      'Recibes tu canon aunque el inquilino no pague.',
      'Acceso a reparaciones sobre tus bienes y protección de tu patrimonio.',
      'La póliza la pagas directo a SURA; TuBroki no te cobra por ella.',
      'Es requisito para sumar la administración mensual Te Cuida.',
    ],
    offers: pickOffers(['cat-asegurar-canon']),
  },
  {
    slug: 'administracion',
    title: 'Administración de inmueble',
    emptyNoun: 'administración de inmueble',
    icon: 'manage_accounts',
    iconTone: 'bg-amber-50 text-amber-800',
    summary:
      'Te Cuida se encarga del día a día con tu inquilino: canon al día, gestión de mora con la póliza, arreglos, un solo WhatsApp para el inquilino y reajuste por IPC. Sin mandato.',
    points: [
      'Solo se ofrece junto con una póliza de arrendamiento.',
      'La póliza SURA la pagas directo a SURA, no a TuBroki.',
    ],
    offers: pickOffers(['cat-administracion']),
  },
  {
    slug: 'gestion-completa',
    premium: true,
    title: 'Gestión completa',
    emptyNoun: 'gestión completa',
    icon: 'home_work',
    iconTone: 'bg-secondary-fixed text-secondary',
    summary:
      'Todo para arrendar: desde la publicación hasta la firma del contrato, con un solo pago de $629.000 COP. Un experto te guía en cada fase; tú muestras el inmueble y nosotros nos encargamos del resto.',
    points: [
      'Incluye publicación y atención de interesados, contrato personalizado con firma digital, inventario y actas de entrega.',
      'No incluye antecedentes ni póliza.',
    ],
    offers: pickOffers([CATALOG_PACKAGE.id]),
  },
]

export function getCatalogSection(slug: string): CatalogSection | undefined {
  return CATALOG_SECTIONS.find((section) => section.slug === slug)
}

export function sectionHref(slug: CatalogSectionSlug, propertyId?: string | null) {
  return withInmueble(`${SECTIONS_BASE_PATH}/${slug}`, propertyId)
}
