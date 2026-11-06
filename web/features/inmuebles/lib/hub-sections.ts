export const HUB_SECTIONS = [
  { value: 'resumen', label: 'Resumen' },
  { value: 'mensajes', label: 'Mensajes' },
  { value: 'casos', label: 'Casos / Operaciones' },
  { value: 'seguros', label: 'Seguros' },
  { value: 'agendamientos', label: 'Agendamientos' },
  { value: 'interesados', label: 'Gestión de interesados' },
  { value: 'datos', label: 'Datos Generales' },
  { value: 'recursos', label: 'Recursos' },
  { value: 'contratos', label: 'Contratos' },
  { value: 'financieros', label: 'Datos Financieros' },
  { value: 'integraciones', label: 'Integraciones' },
  { value: 'personal', label: 'Personal' },
] as const

export type HubSection = (typeof HUB_SECTIONS)[number]['value']

export function parseHubSection(raw: string | null): HubSection {
  if (raw && HUB_SECTIONS.some((s) => s.value === raw)) return raw as HubSection
  return 'resumen'
}
