import { CATALOG_INDIVIDUAL, CATALOG_PACKAGE, offerWaMessage } from '../catalog'
import { CATALOG_SECTIONS, getCatalogSection, sectionHref } from '../catalog-sections'

describe('CATALOG_SECTIONS', () => {
  it('cada sección tiene al menos una oferta real del catálogo', () => {
    const known = new Set([CATALOG_PACKAGE.id, ...CATALOG_INDIVIDUAL.map((o) => o.id)])
    for (const section of CATALOG_SECTIONS) {
      expect(section.offers.length).toBeGreaterThan(0)
      for (const offer of section.offers) expect(known.has(offer.id)).toBe(true)
    }
  })

  it('los slugs son únicos y resuelven', () => {
    const slugs = CATALOG_SECTIONS.map((s) => s.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(getCatalogSection(slug)?.slug).toBe(slug)
    expect(getCatalogSection('nope')).toBeUndefined()
  })

  it('sectionHref conserva el inmueble', () => {
    expect(sectionHref('contratos')).toBe('/servicios/productos/contratos')
    expect(sectionHref('contratos', 'p1')).toBe('/servicios/productos/contratos?inmueble=p1')
  })
})

describe('offerWaMessage', () => {
  const [gratis, pagada] = CATALOG_INDIVIDUAL
  it('usa una frase propia para lo gratuito y abre el wizard en la misma pantalla', () => {
    expect(offerWaMessage(gratis!)).toBe('Hola, quiero publicar gratis mi inmueble en tubroki.com')
    expect(gratis?.inAppAction).toBe('publicar-gratis')
  })
  it('es neutra para el resto y menciona el inmueble', () => {
    expect(offerWaMessage(pagada!, 'calle 2')).toBe(
      `Hola, me interesa ${pagada!.title} (inmueble: calle 2)`,
    )
  })
})
