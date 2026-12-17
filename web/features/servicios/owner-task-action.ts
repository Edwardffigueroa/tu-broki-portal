/**
 * Pure mapping from an owner task in a service track to its destination in the
 * customer portal. Kept free of React/Next imports for node Jest tests.
 */

import { CALENDLY_ASESORIA_URL, whatsappHref } from './catalog'

export type OwnerTaskAction =
  | { kind: 'link_property'; label: string }
  | { kind: 'link'; href: string; label: string; external?: boolean }

export type OwnerTaskAgent = { name: string; whatsapp: string | null } | null | undefined

export function resolveOwnerTaskAction(
  task: { id: string; actor: string; status: string },
  propertyId: string | null,
  agent?: OwnerTaskAgent,
): OwnerTaskAction | null {
  if (task.actor !== 'owner' || task.status === 'done') return null

  // Kickoff videocall: doesn't need a property. Talk to the agent if there is
  // one with WhatsApp; otherwise book it in Calendly.
  if (task.id === 'act-scheduled') {
    if (agent?.whatsapp) {
      return {
        kind: 'link',
        href: whatsappHref(agent.whatsapp, `Hola ${agent.name}, quiero agendar la videollamada de inicio de mi servicio.`),
        label: 'Agendar con mi agente',
        external: true,
      }
    }
    return { kind: 'link', href: CALENDLY_ASESORIA_URL, label: 'Agendar videollamada', external: true }
  }

  if (!propertyId) return { kind: 'link_property', label: 'Vincular inmueble' }

  const encodedId = encodeURIComponent(propertyId)
  switch (task.id) {
    case 'act-photos':
    case 'act-docs-request':
      return { kind: 'link', href: `/mis-inmuebles/${encodedId}?seccion=recursos`, label: 'Subir fotos' }
    case 'act-ctl':
      return { kind: 'link', href: `/mis-inmuebles/${encodedId}?seccion=recursos`, label: 'Subir documentos' }
    case 'act-specs':
    case 'act-ph':
      return { kind: 'link', href: `/mis-inmuebles/${encodedId}?seccion=datos`, label: 'Completar datos' }
    case 'act-visit-hours':
    case 'act-visit-link':
      return {
        kind: 'link',
        href: `/mis-inmuebles/${encodedId}?seccion=agendamientos`,
        label: 'Configurar horarios',
      }
    case 'act-owner-id':
      return { kind: 'link', href: '/cuenta', label: 'Completar mis datos' }
    default:
      return { kind: 'link', href: `/mis-inmuebles/${encodedId}?seccion=resumen`, label: 'Ir al inmueble' }
  }
}
