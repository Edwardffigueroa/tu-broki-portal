import { fallbackFichaProgress, fichaProgressCopy } from '../ficha-progress'

describe('fallbackFichaProgress', () => {
  it('uses the same 6 Ops block ids', () => {
    const progress = fallbackFichaProgress(null, 0)
    expect(progress.blocks.map((block) => block.id)).toEqual([
      'photos',
      'ctl',
      'specs',
      'visit_hours',
      'owner_id',
      'ph_rules',
    ])
    expect(progress.percent).toBe(0)
  })

  it('marks specs when address, type and canon are present', () => {
    const progress = fallbackFichaProgress(
      { address: 'Calle 15 # 100-20', propertyType: 'apartamento', rentalPrice: 1_800_000 },
      0
    )
    expect(progress.blocks.find((block) => block.id === 'specs')?.ready).toBe(true)
    expect(progress.percent).toBe(17)
  })

  it('requires both CTL code and PDF for ctl block in fallback', () => {
    const withoutPdf = fallbackFichaProgress({ officialId: '370-123' }, 0, false)
    expect(withoutPdf.blocks.find((block) => block.id === 'ctl')?.ready).toBe(false)

    const withPdf = fallbackFichaProgress({ officialId: '370-123' }, 0, true)
    expect(withPdf.blocks.find((block) => block.id === 'ctl')?.ready).toBe(true)
  })
})

describe('fichaProgressCopy', () => {
  it('says how many datos faltan', () => {
    const copy = fichaProgressCopy(fallbackFichaProgress({ address: 'Calle 15', propertyType: 'apartamento' }, 0))
    expect(copy.missing).toMatch(/Faltan/)
  })
})

describe('fichaReviewNotices (ops-18)', () => {
  it('lists corrections first, then blocks in review and the confirmed count', () => {
    const { fichaReviewNotices } = jest.requireActual('../ficha-progress') as typeof import('../ficha-progress')
    const notices = fichaReviewNotices({
      percent: 50,
      blocks: [
        { id: 'photos', label: 'Fotos', ready: true, review: { state: 'needs_changes', reason: 'las fotos están oscuras o borrosas' } },
        { id: 'ctl', label: 'Certificado de tradición', ready: true, review: { state: 'submitted', reason: null } },
        { id: 'specs', label: 'Ficha y canon', ready: true, review: { state: 'confirmed', reason: null } },
        { id: 'owner_id', label: 'Datos del propietario', ready: false, review: null },
      ],
    })
    expect(notices.map((n) => n.text)).toEqual([
      'Tu agente te pidió un ajuste en fotos: las fotos están oscuras o borrosas.',
      'Tu agente está revisando: certificado de tradición.',
      'Tu agente ya confirmó 1 de 4 bloques.',
    ])
  })
})
