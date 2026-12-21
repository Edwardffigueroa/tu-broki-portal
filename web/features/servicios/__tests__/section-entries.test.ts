import {
  childAsTrack,
  isOwnedStatus,
  ownedOffers,
  ownedSectionCount,
  sectionEntries,
  trackSectionSlugs,
} from '../section-entries'
import type { OwnerServiceChild, OwnerServiceStatus, OwnerServiceTrack } from '../types'

function child(over: Partial<OwnerServiceChild> = {}): OwnerServiceChild {
  return {
    id: 'child-1',
    kind: 'insurance_policy',
    title: 'Póliza de arrendamiento SURA',
    payerLabel: 'Pagas a SURA',
    status: 'active',
    statusLabel: 'Activo',
    statusDetail: null,
    attention: null,
    lastMilestone: null,
    progressPercent: 100,
    phase: null,
    steps: [],
    ...over,
  }
}

function track(over: Partial<OwnerServiceTrack> = {}): OwnerServiceTrack {
  return {
    id: 'track-1',
    propertyId: 'prop-1',
    kind: 'service',
    title: 'Servicio',
    payerLabel: 'Pagado',
    status: 'in_progress',
    statusLabel: 'En curso',
    statusDetail: null,
    attention: null,
    progressPercent: null,
    phase: null,
    lastMilestone: null,
    startedAt: '2026-11-10T00:00:00.000Z',
    closedAt: null,
    isHistorical: false,
    children: [],
    steps: [],
    currentTasks: [],
    currentServiceTitle: null,
    ...over,
  }
}

const row = (t: OwnerServiceTrack, label = 'calle 2') => ({ track: t, label })

describe('isOwnedStatus', () => {
  it.each<[OwnerServiceStatus, boolean]>([
    ['active', true],
    ['in_progress', true],
    ['done', true],
    ['pending', false],
    ['not_contracted', false],
  ])('%s → %s', (status, expected) => {
    expect(isOwnedStatus(status)).toBe(expected)
  })
})

describe('sectionEntries', () => {
  it('paquete: solo cuenta en Gestión completa si no tiene piezas contratadas', () => {
    const pkg = track({
      kind: 'package',
      title: 'Todo para Arrendar',
      children: [
        child({ id: 'c1', status: 'not_contracted' }),
        child({ id: 'c2', kind: 'te_cuida', title: 'TuBroki Te Cuida', status: 'pending' }),
      ],
    })
    expect(sectionEntries([row(pkg)], 'gestion-completa')).toHaveLength(1)
    expect(sectionEntries([row(pkg)], 'administracion')).toHaveLength(0)
    expect(sectionEntries([row(pkg)], 'proteccion')).toHaveLength(0)
    expect(trackSectionSlugs(pkg)).toEqual(['gestion-completa'])
  })

  it('paquete: reparte las piezas contratadas — póliza en Protección, Te Cuida en Administración', () => {
    const pkg = track({
      id: 'pkg',
      kind: 'package',
      title: 'Todo para Arrendar',
      children: [
        child({ id: 'poliza', status: 'active' }),
        child({ id: 'tc', kind: 'te_cuida', title: 'TuBroki Te Cuida', status: 'not_contracted' }),
      ],
    })
    expect(sectionEntries([row(pkg)], 'administracion')).toHaveLength(0)
    const entries = sectionEntries([row(pkg)], 'proteccion')
    expect(entries).toHaveLength(1)
    const [entry] = entries
    expect(entry?.track.kind).toBe('insurance_policy')
    expect(entry?.track.propertyId).toBe('prop-1')
    expect(entry?.parentTitle).toBe('Todo para Arrendar')
    expect(entry?.key).toBe('pkg:poliza')
    expect(entry?.href).toContain('/servicios/pkg')
  })

  it('Te Cuida suelto va a Administración y la póliza suelta a Protección', () => {
    expect(trackSectionSlugs(track({ kind: 'te_cuida', title: 'TuBroki Te Cuida' }))).toEqual([
      'administracion',
    ])
    expect(trackSectionSlugs(track({ kind: 'insurance_policy' }))).toEqual(['proteccion'])
  })

  it('un servicio suelto aparece en todas las secciones que coinciden (sin depender del orden)', () => {
    expect(trackSectionSlugs(track({ title: 'Contrato + estudio de inquilino' }))).toEqual([
      'estudio-inquilinos',
      'contratos',
    ])
  })

  it.each([
    ['Publicación en múltiples portales + atención', ['publicaciones']],
    ['Publicar gratis en TuBroki', ['publicaciones']],
    ['Estudiar inquilino', ['estudio-inquilinos']],
    ['Contrato de arrendamiento', ['contratos']],
    ['Todo para arrendar', ['gestion-completa']],
    ['Servicio que no conocemos', []],
  ])('"%s" → %j', (title, expected) => {
    expect(trackSectionSlugs(track({ title }))).toEqual(expected)
  })
})

describe('ownedOffers', () => {
  it('marca Te Cuida y póliza como ya contratados por inmueble', () => {
    const pkg = track({
      kind: 'package',
      title: 'Todo para Arrendar',
      children: [
        child({ id: 'poliza', status: 'active' }),
        child({ id: 'tc', kind: 'te_cuida', title: 'TuBroki Te Cuida', status: 'active' }),
      ],
    })
    const rows = [row(pkg)]
    const poliza = ownedOffers(sectionEntries(rows, 'proteccion'))
    const teCuida = ownedOffers(sectionEntries(rows, 'administracion'))
    expect(poliza.get('cat-asegurar-canon')).toEqual([{ propertyId: 'prop-1', label: 'calle 2' }])
    expect(teCuida.get('cat-administracion')).toEqual([{ propertyId: 'prop-1', label: 'calle 2' }])
  })

  it('no marca como contratado lo que solo estás pensando', () => {
    const pkg = track({
      kind: 'package',
      title: 'Todo para Arrendar',
      children: [child({ status: 'pending' })],
    })
    expect(ownedOffers(sectionEntries([row(pkg)], 'proteccion')).size).toBe(0)
  })

  it('el paquete cuenta como contratado en Gestión completa', () => {
    const pkg = track({ kind: 'package', title: 'Todo para Arrendar' })
    const owned = ownedOffers(sectionEntries([row(pkg)], 'gestion-completa'))
    expect(owned.get('cat-todo-arrendar')).toHaveLength(1)
  })

  it('estudiar inquilino y contrato se pueden repetir: nunca quedan bloqueados', () => {
    const estudio = track({ title: 'Estudiar inquilino', status: 'done' })
    expect(ownedOffers(sectionEntries([row(estudio)], 'estudio-inquilinos')).size).toBe(0)
  })

  it('lista cada inmueble una sola vez', () => {
    const a = track({ id: 'a', kind: 'te_cuida', title: 'TuBroki Te Cuida', status: 'active' })
    const b = track({ id: 'b', kind: 'te_cuida', title: 'TuBroki Te Cuida', status: 'active' })
    const owned = ownedOffers(sectionEntries([row(a), row(b)], 'administracion'))
    expect(owned.get('cat-administracion')).toHaveLength(1)
  })

  it('publicaciones: detecta cada opción por separado', () => {
    const gratis = track({ title: 'Publicación gratis en TuBroki', status: 'active' })
    const pagada = track({
      id: 'p2',
      propertyId: 'prop-2',
      title: 'Publicación en múltiples portales + atención',
      status: 'in_progress',
    })
    const owned = ownedOffers(sectionEntries([row(gratis), row(pagada, 'sdfsdf')], 'publicaciones'))
    expect(owned.get('cat-publica-gratis')).toEqual([{ propertyId: 'prop-1', label: 'calle 2' }])
    expect(owned.get('cat-publicacion')).toEqual([{ propertyId: 'prop-2', label: 'sdfsdf' }])
  })

  it('un servicio histórico no bloquea volver a ofrecerlo', () => {
    const vieja = track({
      title: 'Publicación en múltiples portales + atención',
      status: 'done',
      isHistorical: true,
    })
    expect(ownedOffers(sectionEntries([row(vieja)], 'publicaciones')).size).toBe(0)
  })
})

describe('ownedSectionCount', () => {
  it('cuenta solo servicios realmente contratados', () => {
    const rows = [
      { track: track({ id: 'a', title: 'Contrato de arrendamiento', status: 'done' }), label: 'x' },
      { track: track({ id: 'b', title: 'Contrato de arrendamiento', status: 'pending' }), label: 'x' },
      { track: track({ id: 'c', title: 'Contrato de arrendamiento', status: 'not_contracted' }), label: 'x' },
    ]
    expect(ownedSectionCount(rows, 'contratos')).toBe(1)
    expect(ownedSectionCount(rows, 'publicaciones')).toBe(0)
  })
})

describe('ops-21 · Te Cuida inside a package', () => {
  const link = { administrationId: 'adm-1', detailHref: '/servicios/te-cuida/adm-1?inmueble=prop-1' }
  const tc = child({ id: 'addon:tc-1', kind: 'te_cuida', title: 'TuBroki Te Cuida', teCuida: link })
  const policy = child({ id: 'addon:pol-1' })
  const pkg = track({ id: 'order:o-1', kind: 'package', title: 'Todo para arrendar', children: [tc, policy] })

  it('childAsTrack copies teCuida', () => {
    expect(childAsTrack(tc, pkg).teCuida).toEqual(link)
    expect(childAsTrack(policy, pkg).teCuida).toBeUndefined()
  })

  it('the Te Cuida child opens its own path; the policy child keeps the package one', () => {
    const [admin] = sectionEntries([row(pkg)], 'administracion')
    expect(admin?.href).toBe('/servicios/addon/tc-1?inmueble=prop-1')
    expect(admin?.track.teCuida).toEqual(link)
    const [prot] = sectionEntries([row(pkg)], 'proteccion')
    expect(prot?.href).toBe('/servicios/order/o-1?inmueble=prop-1')
  })
})
