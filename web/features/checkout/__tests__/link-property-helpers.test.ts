import {
  canConfirmLinkProperty,
  resolveInitialLinkProperty,
  type LinkPropertyOption,
} from '@/web/features/checkout/link-property-helpers'

const options: LinkPropertyOption[] = [
  { id: 'p-ok', label: 'Apto 302 · Calle 5', eligible: true, reason: null },
  {
    id: 'p-no-line',
    label: 'Casa · Cra 1',
    eligible: false,
    reason: 'Falta indicar si el inmueble es para arriendo o venta',
  },
  {
    id: 'p-active',
    label: 'Loft · Av 6',
    eligible: false,
    reason: 'Ya tienes este servicio activo en este inmueble',
  },
]

describe('link-property-helpers', () => {
  it('blocks confirming ineligible or missing properties', () => {
    expect(canConfirmLinkProperty(options, null, false)).toBe(false)
    expect(canConfirmLinkProperty(options, 'p-no-line', false)).toBe(false)
    expect(canConfirmLinkProperty(options, 'p-active', false)).toBe(false)
    expect(canConfirmLinkProperty(options, 'p-ok', true)).toBe(false)
    expect(canConfirmLinkProperty(options, 'p-ok', false)).toBe(true)
  })

  it('preselects initial property only if eligible', () => {
    expect(resolveInitialLinkProperty(options, 'p-ok')).toBe('p-ok')
    expect(resolveInitialLinkProperty(options, 'p-no-line')).toBeNull()
    expect(resolveInitialLinkProperty(options, 'p-active')).toBeNull()
    expect(resolveInitialLinkProperty(options, null)).toBeNull()
  })
})

import { linkOptionsWithoutOffer, resolveLinkOfferId } from '@/web/features/checkout/link-property-helpers'

describe('link dialog offer resolution', () => {
  it('uses the case offer, defaults when absent, none when null', () => {
    expect(resolveLinkOfferId('gestion-completa')).toBe('gestion-completa')
    expect(resolveLinkOfferId(undefined)).toBe('gestion-completa')
    expect(resolveLinkOfferId(null)).toBeNull()
  })

  it('lists every property as selectable without an offer', () => {
    expect(linkOptionsWithoutOffer([{ id: 'p', name: ' ', address: 'Cra 1' }])).toEqual([
      { id: 'p', label: 'Cra 1', eligible: true, reason: null },
    ])
  })
})
