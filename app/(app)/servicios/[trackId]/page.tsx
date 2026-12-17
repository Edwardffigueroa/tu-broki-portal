import type { Metadata } from 'next'
import { ServicioDetallePage } from '@/web/features/servicios/servicio-detalle-page'

export const metadata: Metadata = {
  title: 'Detalle del servicio',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <ServicioDetallePage />
}
