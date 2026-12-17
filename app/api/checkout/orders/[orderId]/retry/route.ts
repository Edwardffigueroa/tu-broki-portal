import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  return proxyCorePassthrough(
    request,
    `/api/me/checkout/${encodeURIComponent(orderId)}/retry`,
    'No pudimos reintentar el pago'
  )
}
