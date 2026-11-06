import { proxyPropertyPath } from '@/shared/lib/proxy-property'

type Params = { params: Promise<{ id: string; path: string[] }> }

async function handle(request: Request, { params }: Params) {
  const { id, path } = await params
  return proxyPropertyPath(request, id, path.join('/'))
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
