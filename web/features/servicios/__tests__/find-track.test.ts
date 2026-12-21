import type { OwnerProperty } from '@/shared/types/portal'
import { findServicioTrack, findTeCuidaTrack } from '../find-track'
import type { OwnerServiceChild } from '../types'
import { makeTrack } from './payment-fixtures'

const property = { id: 'p-1', name: 'Apto 301', address: 'Calle 2' } as OwnerProperty
const link = { administrationId: 'adm-1', detailHref: '/servicios/te-cuida/adm-1?inmueble=p-1' }

function child(over: Partial<OwnerServiceChild> = {}): OwnerServiceChild {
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
    phase: { current: 2, total: 4, name: 'Póliza y contrato' },
    steps: [],
    ...over,
  }
}

const pkg = makeTrack({ id: 'order:o-1', title: 'Todo para arrendar', children: [child({ teCuida: link })] })

describe('findServicioTrack', () => {
  it('resolves a package child by addon:X, shaped as a track', () => {
    const found = findServicioTrack([{ property, tracks: [pkg] }], 'addon:tc-1')
    expect(found?.track.id).toBe('addon:tc-1')
    expect(found?.track.kind).toBe('te_cuida')
    expect(found?.track.teCuida).toEqual(link)
    expect(found?.parentTitle).toBe('Todo para arrendar')
  })

  it('a first-level track wins over a child with the same id', () => {
    const top = makeTrack({ id: 'addon:tc-1', kind: 'te_cuida', title: 'Te Cuida suelto' })
    const found = findServicioTrack([{ property, tracks: [pkg, top] }], 'addon:tc-1')
    expect(found?.track.title).toBe('Te Cuida suelto')
    expect(found?.parentTitle).toBeNull()
  })

  it('unknown id → null', () => {
    expect(findServicioTrack([{ property, tracks: [pkg] }], 'addon:nope')).toBeNull()
  })
})

describe('findTeCuidaTrack', () => {
  it('finds the child by administration id', () => {
    const found = findTeCuidaTrack([{ property, tracks: [pkg] }], 'adm-1')
    expect(found?.property.id).toBe('p-1')
    expect(found?.child?.id).toBe('addon:tc-1')
  })
  it('finds a standalone track', () => {
    const top = makeTrack({ id: 'admin:adm-2', kind: 'te_cuida', teCuida: { administrationId: 'adm-2', detailHref: '/servicios/te-cuida/adm-2' } })
    expect(findTeCuidaTrack([{ property, tracks: [top] }], 'adm-2')?.track.id).toBe('admin:adm-2')
  })
  it('null when missing', () => {
    expect(findTeCuidaTrack([{ property, tracks: [pkg] }], 'adm-x')).toBeNull()
  })
})
