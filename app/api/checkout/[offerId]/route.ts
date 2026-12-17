import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'

export async function GET(request: Request, { params }: { params: Promise<{ offerId: string }> }) {
  const { offerId } = await params
  return proxyCorePassthrough(
    request,
    `/api/me/checkout/offers/${encodeURIComponent(offerId)}`,
    'No pudimos cargar el servicio'
  )
}
