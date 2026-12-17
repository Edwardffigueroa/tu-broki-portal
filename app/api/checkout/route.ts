import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'

export async function POST(request: Request) {
  return proxyCorePassthrough(request, '/api/me/checkout', 'No pudimos iniciar el pago')
}
