import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'

export async function GET(request: Request) {
  const url = new URL(request.url)
  return proxyCorePassthrough(
    request,
    `/api/me/maps/geocode${url.search}`,
    'No pudimos buscar la dirección',
  )
}
