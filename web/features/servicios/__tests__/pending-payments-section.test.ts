/**
 * Static render (node env, no jsdom): checks what the owner sees per status.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PendingPaymentsSection } from '@/web/features/servicios/pending-payments-section'
import { ServiceTrackCard } from '@/web/features/servicios/service-track-card'
import type { PaymentRow } from '@/web/features/servicios/payment-state'
import { makePayment, makeTrack } from './payment-fixtures'

function render(node: ReturnType<typeof createElement>) {
  const client = new QueryClient()
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, node))
}

function row(over: Parameters<typeof makePayment>[0], label = 'Apto 301'): PaymentRow {
  const payment = makePayment(over)
  return { track: makeTrack({ payment }), payment, label }
}

describe('PendingPaymentsSection', () => {
  it('renders nothing without unpaid purchases', () => {
    expect(render(createElement(PendingPaymentsSection, { rows: [] }))).toBe('')
  })

  it('shows product, amount, property, chip and actions per status', () => {
    const html = render(
      createElement(PendingPaymentsSection, {
        rows: [
          row({ orderId: 'o-p', status: 'pending' }),
          row({ orderId: 'o-d', status: 'declined' }, 'Sin inmueble vinculado'),
          row({ orderId: 'o-r', status: 'refunded', retryable: false }),
        ],
      }),
    )
    expect(html).toContain('Pagos por completar (3)')
    expect(html).toContain('Todo para arrendar')
    expect(html).toContain('$629.000 COP')
    expect(html).toContain('Sin inmueble vinculado')
    expect(html).toContain('Pago pendiente')
    expect(html).toContain('Pago rechazado')
    expect(html).toContain('Pago reembolsado')
    expect(html.match(/Reintentar el pago/g)).toHaveLength(2)
    expect(html.match(/Contratar de nuevo/g)).toHaveLength(1)
    expect(html).toContain('href="/contratar/gestion-completa"')
    expect(html).toContain('href="/contratar/resultado?orden=o-d"')
    expect(html).toContain('Hablar con un asesor')
  })

  it('hides retry when the order is not retryable', () => {
    const html = render(createElement(PendingPaymentsSection, { rows: [row({ retryable: false })] }))
    expect(html).not.toContain('Reintentar el pago')
    expect(html).toContain('Contratar de nuevo')
  })

  it('shows an error state with retry', () => {
    const html = render(createElement(PendingPaymentsSection, { rows: [], isError: true, onRetryLoad: () => {} }))
    expect(html).toContain('No pudimos revisar tus pagos pendientes.')
  })
})

describe('ServiceTrackCard with payment', () => {
  it('shows the payment chip and CTA instead of progress', () => {
    const track = makeTrack({ payment: makePayment({ status: 'declined' }) })
    const html = render(createElement(ServiceTrackCard, { track, propertyLabel: 'Apto 301' }))
    expect(html).toContain('Pago rechazado')
    expect(html).toContain('Reintentar el pago')
    expect(html).toContain('Ver estado')
    expect(html).not.toContain('Progreso del servicio')
  })

  it('keeps the normal card for paid tracks', () => {
    const html = render(createElement(ServiceTrackCard, { track: makeTrack(), propertyLabel: 'Apto 301' }))
    expect(html).not.toContain('Reintentar el pago')
  })
})
