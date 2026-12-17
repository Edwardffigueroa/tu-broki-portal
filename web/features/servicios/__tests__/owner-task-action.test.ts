import { resolveOwnerTaskAction } from '@/web/features/servicios/owner-task-action'

describe('resolveOwnerTaskAction', () => {
  it('returns null for non-owner tasks or completed tasks', () => {
    expect(resolveOwnerTaskAction({ id: 'act-photos', actor: 'tubroki', status: 'current' }, 'p1')).toBeNull()
    expect(resolveOwnerTaskAction({ id: 'act-photos', actor: 'owner', status: 'done' }, 'p1')).toBeNull()
  })

  it('asks to link property when propertyId is null', () => {
    expect(resolveOwnerTaskAction({ id: 'act-photos', actor: 'owner', status: 'current' }, null)).toEqual({
      kind: 'link_property',
      label: 'Vincular inmueble',
    })
  })

  it('maps owner tasks to the matching ficha step or account page', () => {
    expect(resolveOwnerTaskAction({ id: 'act-photos', actor: 'owner', status: 'current' }, 'p-1')).toEqual({
      kind: 'link',
      href: '/mis-inmuebles/p-1?paso=fotos',
      label: 'Subir fotos',
    })
    expect(resolveOwnerTaskAction({ id: 'act-ctl', actor: 'owner', status: 'upcoming' }, 'p-1')).toEqual({
      kind: 'link',
      href: '/mis-inmuebles/p-1?paso=fotos',
      label: 'Subir documentos',
    })
    expect(resolveOwnerTaskAction({ id: 'act-specs', actor: 'owner', status: 'current' }, 'p-1')).toEqual({
      kind: 'link',
      href: '/mis-inmuebles/p-1?paso=detalles',
      label: 'Completar datos',
    })
    expect(resolveOwnerTaskAction({ id: 'act-visit-hours', actor: 'owner', status: 'current' }, 'p-1')).toEqual({
      kind: 'link',
      href: '/mis-inmuebles/p-1?paso=propietario',
      label: 'Configurar horarios',
    })
    expect(resolveOwnerTaskAction({ id: 'act-owner-id', actor: 'owner', status: 'current' }, 'p-1')).toEqual({
      kind: 'link',
      href: '/mis-inmuebles/p-1?paso=propietario',
      label: 'Completar mis datos',
    })
  })

  it('act-scheduled opens the agent WhatsApp, else Calendly, even without property', () => {
    const task = { id: 'act-scheduled', actor: 'owner', status: 'current' }
    const withAgent = resolveOwnerTaskAction(task, null, { name: 'Laura', whatsapp: '3001234567' })
    expect(withAgent).toMatchObject({ kind: 'link', external: true, label: 'Agendar con mi agente' })
    expect(withAgent && 'href' in withAgent ? withAgent.href : '').toMatch(/^https:\/\/wa\.me\/573001234567\?text=/)
    expect(resolveOwnerTaskAction(task, 'p-1', { name: 'Laura', whatsapp: null })).toEqual({
      kind: 'link',
      href: 'https://calendly.com/soporte-tubroki/asesoria-tubroki',
      label: 'Agendar videollamada',
      external: true,
    })
    expect(resolveOwnerTaskAction(task, null)).toMatchObject({ kind: 'link', external: true })
    expect(resolveOwnerTaskAction({ ...task, status: 'done' }, null)).toBeNull()
  })
})
