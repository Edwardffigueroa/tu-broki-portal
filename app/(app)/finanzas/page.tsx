import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = {
  title: 'Finanzas',
  robots: { index: false, follow: false },
}

/** Default Finanzas landing → Mis Transacciones */
export default function Page() {
  redirect('/finanzas/transacciones')
}
