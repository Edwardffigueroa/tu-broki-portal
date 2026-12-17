import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'

export async function GET(request: Request) {
  return proxyCorePassthrough(request, '/api/me/services', 'No pudimos cargar tus servicios')
}
