import type { Metadata } from 'next'
import { IngresosPage } from '@/web/features/finanzas/ingresos-page'

export const metadata: Metadata = {
  title: 'Mis Ingresos',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <IngresosPage />
}
