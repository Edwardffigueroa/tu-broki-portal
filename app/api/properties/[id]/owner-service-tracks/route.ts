import { proxyCorePath } from '@/shared/lib/proxy-property'

type Params = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Params) {
  const { id } = await params
  return proxyCorePath(
    request,
    `/api/properties/${encodeURIComponent(id)}/owner-service-tracks`,
  )
}
