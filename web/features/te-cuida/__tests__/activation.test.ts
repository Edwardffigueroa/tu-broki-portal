import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ActivationSteps, AuthorizationSection } from '../sections/activation'
import { safePayHref, safeSignHref } from '../present'
import { TeCuidaDetailLink } from '../te-cuida-detail-link'
import type { OwnerTeCuidaOnboarding } from '../types'
import { SIGNED } from './fixtures'

const wrap = (node: ReactNode) =>
  renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, node))

function onboarding(over: Partial<OwnerTeCuidaOnboarding> = {}): OwnerTeCuidaOnboarding {
  return {
    steps: [
      { key: 'decision', title: 'Decisión', status: 'done', note: null },
      { key: 'policy_contract', title: 'Póliza y contrato', status: 'done', note: null },
      { key: 'first_fee', title: 'Primera cuota', status: 'current', note: 'Paga tu primera cuota de $59.000 COP.' },
      { key: 'authorization', title: 'Autorización firmada', status: 'current', note: 'Firma tu autorización de gestión.' },
      { key: 'active', title: 'Administración activa', status: 'upcoming', note: null },
    ],
    doneCount: 2,
    total: 5,
    allDone: false,
    firstFee: { amountCop: 59000, dueDate: '2026-12-28', payHref: SIGNED, overdue: false },
    authorization: { status: 'sent', signedAt: null, canSign: true },
    terms: {
      version: 1,
      title: 'Autorización de gestión y condiciones del servicio TuBroki Te Cuida',
      sections: [{ title: '2. Esto no es un mandato', paragraphs: ['TuBroki no recibe el canon.'] }],
    },
    ...over,
  }
}

describe('ops-23 ActivationSteps with onboarding', () => {
  it('shows the 5 steps, the pay button and «Firmar ahora» in parallel', () => {
    const out = wrap(
      createElement(ActivationSteps, {
        track: null,
        parentTitle: null,
        loading: false,
        onboarding: onboarding(),
        propertyId: 'prop-1',
        adminId: 'adm-1',
      }),
    )
    expect(out).toContain('Autorización firmada')
    expect(out).toContain('Pagar $59.000 COP')
    expect(out).toContain(`href="${SIGNED}"`)
    expect(out).toContain('Firmar ahora')
  })

  it('no actions once both are done', () => {
    const done = onboarding({
      steps: onboarding().steps.map((s) => ({ ...s, status: 'done' as const, note: null })),
      doneCount: 5,
      allDone: true,
      firstFee: null,
      authorization: { status: 'signed', signedAt: '2026-12-20T10:00:00.000Z', canSign: false },
    })
    const out = wrap(
      createElement(ActivationSteps, { track: null, parentTitle: null, loading: false, onboarding: done, propertyId: 'p', adminId: 'a' }),
    )
    expect(out).toContain('Activación completa: 5 de 5 pasos')
    expect(out).not.toContain('Firmar ahora')
    expect(out).not.toContain('Pagar $59.000 COP')
  })

  it('without onboarding falls back to the track steps', () => {
    const out = wrap(
      createElement(ActivationSteps, {
        track: { steps: [{ id: 's1', title: 'Decisión', status: 'current', note: null, serviceTitle: 'Te Cuida' }] } as never,
        parentTitle: null,
        loading: false,
      }),
    )
    expect(out).toContain('Decisión')
    expect(out).not.toContain('Firmar ahora')
  })
})

describe('ops-23 AuthorizationSection', () => {
  it('shows status, sign button and the terms', () => {
    const out = wrap(createElement(AuthorizationSection, { onboarding: onboarding(), propertyId: 'p', adminId: 'a' }))
    expect(out).toContain('Autorización y condiciones')
    expect(out).toContain('Te la enviamos por correo. Falta tu firma.')
    expect(out).toContain('Firmar ahora')
    expect(out).toContain('Esto no es un mandato')
    expect(out).toContain('versión 1')
  })

  it('signed: no sign button', () => {
    const out = wrap(
      createElement(AuthorizationSection, {
        onboarding: onboarding({ authorization: { status: 'signed', signedAt: '2026-12-20T10:00:00.000Z', canSign: false } }),
        propertyId: 'p',
        adminId: 'a',
      }),
    )
    expect(out).toContain('Firmada.')
    expect(out).not.toContain('Firmar ahora')
  })

  it('renders nothing for an older core without onboarding', () => {
    expect(wrap(createElement(AuthorizationSection, { onboarding: undefined, propertyId: 'p', adminId: 'a' }))).toBe('')
  })
})

describe('ops-23 URL guards', () => {
  it('safeSignHref only accepts the signing page', () => {
    expect(safeSignHref('https://app.tubroki.com/firmar/abcdefghijklmnopqrstuv')).toBe('https://app.tubroki.com/firmar/abcdefghijklmnopqrstuv')
    expect(safeSignHref('http://localhost:3000/firmar/abcdefghijklmnopqrstuv')).toBe('http://localhost:3000/firmar/abcdefghijklmnopqrstuv')
    expect(safeSignHref('https://evil.com/phish')).toBeNull()
    expect(safeSignHref('http://evil.com/firmar/abcdefghijklmnopqrstuv')).toBeNull()
    expect(safeSignHref('javascript:alert(1)')).toBeNull()
    expect(safeSignHref('/firmar/abcdefghijklmnopqrstuv')).toBeNull()
  })

  it('safePayHref allows plain http only on loopback', () => {
    expect(safePayHref('http://localhost:3000/pagar/tx-1')).toBe('http://localhost:3000/pagar/tx-1')
    expect(safePayHref('http://tubroki.com/pagar/tx')).toBeNull()
  })
})

describe('ops-23 TeCuidaDetailLink pending action', () => {
  it('turns into «Pagar y firmar» pointing at the paso a paso', () => {
    const out = wrap(
      createElement(TeCuidaDetailLink, {
        link: { administrationId: 'adm-1', detailHref: '/servicios/te-cuida/adm-1?inmueble=p', pendingAction: 'pay_and_sign' },
      }),
    )
    expect(out).toContain('Pagar y firmar')
    expect(out).toContain('#activacion')
  })

  it('stays «Ver detalle» with nothing pending', () => {
    const out = wrap(
      createElement(TeCuidaDetailLink, { link: { administrationId: 'adm-1', detailHref: '/servicios/te-cuida/adm-1', pendingAction: null } }),
    )
    expect(out).toContain('Ver detalle')
  })
})
