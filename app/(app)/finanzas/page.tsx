import type { Metadata } from 'next'
import { FinanzasPage } from '@/web/features/finanzas/finanzas-page'

export const metadata: Metadata = {
  title: 'Finanzas',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <FinanzasPage />
}
