import type { Metadata } from 'next'
import { InmuebleCreatePage } from '@/web/features/inmuebles/inmueble-create-page'

export const metadata: Metadata = {
  title: 'Nuevo inmueble',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <InmuebleCreatePage />
}
