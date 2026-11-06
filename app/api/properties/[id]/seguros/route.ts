import { proxyCorePath } from '@/shared/lib/proxy-property'

type Params = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Params) {
  const { id } = await params
  return proxyCorePath(
    request,
    `/api/insurance/requests?propertyId=${encodeURIComponent(id)}`
  )
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params
  const json = (await request.json().catch(() => ({}))) as Record<string, unknown>
  return proxyCorePath(request, '/api/insurance/requests', {
    method: 'POST',
    body: JSON.stringify({
      ...json,
      propertyId: id,
      website: '',
    }),
  })
}
