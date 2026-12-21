import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FeesSection } from '../sections/fees'
import { RentSection } from '../sections/rent'
import { IncidentsSection, MilestonesSection, TimelineSection } from '../sections/activity'
import { TeCuidaAlertBanner, TeCuidaHero } from '../sections/hero'
import { SIGNED, makeDetail, makeFee } from './fixtures'

const html = (node: ReturnType<typeof createElement>) => renderToStaticMarkup(node)

describe('Te Cuida sections', () => {
  it('pay button opens the signed URL in a new tab', () => {
    const out = html(
      createElement(FeesSection, {
        fees: [makeFee({ status: 'pending', statusLabel: 'Por pagar', paidAt: null, payHref: SIGNED })],
      }),
    )
    expect(out).toContain('Pagar cuota')
    expect(out).toContain(`href="${SIGNED}"`)
    expect(out).toContain('target="_blank"')
    expect(out).toContain('rel="noopener noreferrer"')
    expect(out).toContain('Diciembre 2026')
    expect(out).toContain('$59.000 COP')
  })

  it('no pay button for paid fees or unsafe links', () => {
    expect(html(createElement(FeesSection, { fees: [makeFee()] }))).not.toContain('Pagar cuota')
    expect(
      html(createElement(FeesSection, { fees: [makeFee({ status: 'pending', payHref: '/pagar/tx-1' })] })),
    ).not.toContain('Pagar cuota')
  })

  it('empty states', () => {
    expect(html(createElement(FeesSection, { fees: [] }))).toContain('Aún no hay cuotas registradas')
    expect(html(createElement(RentSection, { rent: [], tenantShortName: null }))).toContain(
      'Cuando empiece el contrato verás aquí cada pago del canon',
    )
    expect(html(createElement(MilestonesSection, { milestones: [] }))).toContain('Aún no hay fechas clave')
    expect(html(createElement(IncidentsSection, { incidents: [] }))).toContain('No tienes reclamos')
    expect(html(createElement(TimelineSection, { timeline: [] }))).toContain('cada novedad')
  })

  it('rent shows status, proof and reminders as text', () => {
    const out = html(createElement(RentSection, { rent: makeDetail().rent, tenantShortName: 'Ana P.' }))
    expect(out).toContain('Le recordamos al inquilino')
    expect(out).toContain('Comprobante recibido')
    expect(out).toContain('Recordatorio 5 días antes · 30 nov')
    expect(out).toContain('Ana P.')
  })

  it('hero shows price from monthlyFeeCop, code and property link', () => {
    const detail = makeDetail()
    const out = html(
      createElement(TeCuidaHero, {
        detail: { ...detail, administration: { ...detail.administration, monthlyFeeCop: 61000 } },
      }),
    )
    expect(out).toContain('$61.000 COP al mes')
    expect(out).toContain('ADM-2026-0007')
    expect(out).toContain('href="/mis-inmuebles/prop-1"')
    expect(out).toContain('Activa desde el 25 nov 2026')
  })

  it('incident waiting for approval says it will come by WhatsApp', () => {
    const out = html(
      createElement(IncidentsSection, {
        incidents: [
          {
            code: 'INC-1',
            title: 'Fuga en el baño',
            kind: 'damage_incident',
            status: 'awaiting_your_approval',
            statusLabel: 'Espera tu aprobación',
            needsYourApproval: true,
            createdAt: '2026-12-10T15:00:00.000Z',
          },
        ],
      }),
    )
    expect(out).toContain('Espera tu aprobación')
    expect(out).toContain('aprobación por WhatsApp')
  })

  it('alert banner renders nothing when all is fine', () => {
    expect(html(createElement(TeCuidaAlertBanner, { detail: makeDetail() }))).toBe('')
  })
})
