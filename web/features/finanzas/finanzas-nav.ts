export const FINANZAS_SUBNAV = [
  {
    href: '/finanzas/transacciones',
    label: 'Mis Transacciones',
    shortLabel: 'Transacciones',
    icon: 'receipt_long',
  },
  {
    href: '/finanzas/ingresos',
    label: 'Mis Ingresos',
    shortLabel: 'Ingresos',
    icon: 'trending_up',
  },
  {
    href: '/finanzas/datos-bancarios',
    label: 'Mis Datos bancarios',
    shortLabel: 'Bancarios',
    icon: 'account_balance',
  },
] as const

export type FinanzasSection = (typeof FINANZAS_SUBNAV)[number]['href']

export function isFinanzasPath(pathname: string) {
  return pathname === '/finanzas' || pathname.startsWith('/finanzas/')
}

export function finanzasSectionLabel(pathname: string) {
  const hit = FINANZAS_SUBNAV.find((item) => pathname.startsWith(item.href))
  return hit?.label ?? 'Finanzas'
}
