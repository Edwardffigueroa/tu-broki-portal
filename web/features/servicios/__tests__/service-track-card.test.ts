/**
 * Static render (node env, no jsdom): «Ver detalle» of Te Cuida and no nested anchors.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServiceTrackCard } from '@/web/features/servicios/service-track-card'
import type { OwnerServiceChild, OwnerServiceTrack } from '../types'
import { makeTrack } from './payment-fixtures'

const link = { administrationId: 'adm-1', detailHref: '/servicios/te-cuida/adm-1?inmueble=p-1' }

function tcChild(over: Partial<OwnerServiceChild> = {}): OwnerServiceChild {
  return {
    id: 'addon:tc-1',
    kind: 'te_cuida',
    title: 'TuBroki Te Cuida',
    payerLabel: '$59.000 COP al mes',
    status: 'in_progress',
    statusLabel: 'En curso',
    statusDetail: null,
    attention: null,
    lastMilestone: null,
    progressPercent: 50,
    phase: null,
    steps: [],
    ...over,
  }
}

/** True if an <a> opens before the previous one closed. */
function hasNestedAnchor(html: string) {
  let depth = 0
  for (const match of html.matchAll(/<a\b|<\/a>/g)) {
    if (match[0] === '</a>') depth -= 1
    else {
      if (depth > 0) return true
      depth += 1
    }
  }
  return false
}

const render = (track: OwnerServiceTrack) =>
  renderToStaticMarkup(createElement(ServiceTrackCard, { track, propertyLabel: 'Apto 301' }))

describe('ServiceTrackCard · Te Cuida', () => {
  it('package child with teCuida shows «Ver detalle» with its href and no <a> in <a>', () => {
    const html = render(makeTrack({ id: 'order:o-1', children: [tcChild({ teCuida: link })] }))
    expect(html).toContain('Ver detalle')
    expect(html).toContain('href="/servicios/te-cuida/adm-1?inmueble=p-1"')
    expect(html).toContain('href="/servicios/order/o-1?inmueble=p-1"')
    expect(hasNestedAnchor(html)).toBe(false)
  })

  it('without teCuida there is no «Ver detalle»', () => {
    const html = render(makeTrack({ children: [tcChild()] }))
    expect(html).not.toContain('Ver detalle')
    expect(hasNestedAnchor(html)).toBe(false)
  })

  it('standalone Te Cuida card shows «Ver detalle»', () => {
    const html = render(makeTrack({ id: 'admin:adm-1', kind: 'te_cuida', title: 'TuBroki Te Cuida', teCuida: link }))
    expect(html.match(/>Ver detalle</g)).toHaveLength(1)
    expect(hasNestedAnchor(html)).toBe(false)
  })

  it('ignores a detailHref outside /servicios/te-cuida/', () => {
    const html = render(
      makeTrack({ kind: 'te_cuida', teCuida: { administrationId: 'x', detailHref: 'https://evil.com' } }),
    )
    expect(html).not.toContain('Ver detalle')
    expect(html).not.toContain('evil.com')
  })

  it('policy child never shows «Ver detalle»', () => {
    const html = render(makeTrack({ children: [tcChild({ kind: 'insurance_policy', teCuida: link })] }))
    expect(html).not.toContain('Ver detalle')
  })
})
