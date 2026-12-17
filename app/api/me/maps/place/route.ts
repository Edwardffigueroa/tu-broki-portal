import { proxyCorePassthrough } from '@/shared/lib/proxy-core-passthrough'

export async function GET(request: Request) {
  const url = new URL(request.url)
  return proxyCorePassthrough(
    request,
    `/api/me/maps/place${url.search}`,
    'No pudimos cargar esa ubicación',
  )
}
