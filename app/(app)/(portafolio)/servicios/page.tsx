import type { Metadata } from 'next'
import { ServiciosPage } from '@/web/features/servicios/servicios-page'

export const metadata: Metadata = {
  title: 'Servicios',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <ServiciosPage />
}
