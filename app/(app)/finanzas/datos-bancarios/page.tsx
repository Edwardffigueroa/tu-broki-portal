import type { Metadata } from 'next'
import { DatosBancariosPage } from '@/web/features/finanzas/datos-bancarios-page'

export const metadata: Metadata = {
  title: 'Mis Datos bancarios',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <DatosBancariosPage />
}
