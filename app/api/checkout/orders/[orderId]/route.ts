import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'

export async function GET(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  const wompiId = new URL(request.url).searchParams.get('wompiId')
  const qs = wompiId ? `?wompiId=${encodeURIComponent(wompiId)}` : ''
  return proxyCorePassthrough(
    request,
    `/api/me/checkout/${encodeURIComponent(orderId)}${qs}`,
    'No pudimos consultar tu pago'
  )
}
