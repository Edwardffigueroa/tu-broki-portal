import type { Metadata } from 'next'
import { ServicioDetallePage } from '@/web/features/servicios/servicio-detalle-page'

export const metadata: Metadata = {
  title: 'Detalle del servicio',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ trackId: string }> }

export default async function Page({ params }: Props) {
  const { trackId } = await params
  return <ServicioDetallePage trackId={trackId} />
}
