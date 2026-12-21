import { fetchTeCuidaDetail } from '@/web/use-queries/fetch-te-cuida-detail'
import { makeDetail } from '@/web/features/te-cuida/__tests__/fixtures'

function mockFetch(status: number, body: unknown) {
  const fn = jest.fn().mockResolvedValue({
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  })
  global.fetch = fn as unknown as typeof fetch
  return fn
}

describe('fetchTeCuidaDetail', () => {
  const original = global.fetch
  afterEach(() => {
    global.fetch = original
  })

  it('200 → ok, calls the BFF with credentials', async () => {
    const fn = mockFetch(200, { success: true, data: makeDetail() })
    const res = await fetchTeCuidaDetail('prop-1', 'adm-1')
    expect(res.kind).toBe('ok')
    if (res.kind === 'ok') expect(res.data.administration.code).toBe('ADM-2026-0007')
    expect(fn).toHaveBeenCalledWith(
      '/api/properties/prop-1/te-cuida/adm-1',
      expect.objectContaining({ credentials: 'include' }),
    )
  })

  it('fills missing lists so the page never crashes', async () => {
    const detail: Record<string, unknown> = { ...makeDetail() }
    delete detail.fees
    delete detail.timeline
    mockFetch(200, { success: true, data: detail })
    const res = await fetchTeCuidaDetail('prop-1', 'adm-1')
    expect(res.kind === 'ok' && res.data.fees).toEqual([])
    expect(res.kind === 'ok' && res.data.timeline).toEqual([])
  })

  it('404 → not_found', async () => {
    mockFetch(404, { success: false, error: 'No encontramos esta administración' })
    expect(await fetchTeCuidaDetail('prop-1', 'adm-x')).toEqual({ kind: 'not_found' })
  })

  it('500 → error with message', async () => {
    mockFetch(502, { success: false, error: 'No pudimos completar esto. Inténtalo otra vez.' })
    expect(await fetchTeCuidaDetail('prop-1', 'adm-1')).toEqual({
      kind: 'error',
      message: 'No pudimos completar esto. Inténtalo otra vez.',
    })
  })

  it('malformed body → error', async () => {
    mockFetch(200, { success: true, data: { nope: true } })
    expect((await fetchTeCuidaDetail('prop-1', 'adm-1')).kind).toBe('error')
  })

  it('network failure → error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch
    expect((await fetchTeCuidaDetail('prop-1', 'adm-1')).kind).toBe('error')
  })
})
