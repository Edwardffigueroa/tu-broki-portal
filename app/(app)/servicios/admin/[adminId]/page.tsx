import type { Metadata } from 'next'
import { ServicioDetallePage } from '@/web/features/servicios/servicio-detalle-page'

export const metadata: Metadata = {
  title: 'Detalle del servicio',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ adminId: string }> }

export default async function Page({ params }: Props) {
  const { adminId } = await params
  return <ServicioDetallePage trackId={`admin:${adminId}`} />
}
