import type { Metadata } from 'next'
import { TransaccionesPage } from '@/web/features/finanzas/transacciones-page'

export const metadata: Metadata = {
  title: 'Mis Transacciones',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <TransaccionesPage />
}
