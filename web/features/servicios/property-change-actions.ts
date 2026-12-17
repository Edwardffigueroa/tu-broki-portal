export type PropertyChangeVisibility = 'open' | 'locked' | 'unknown'

/** Unlink and replace stay hidden unless the API says the 48 h window is open. */
export function propertyChangeVisibility(canChangeProperty: boolean | undefined): PropertyChangeVisibility {
  if (canChangeProperty === true) return 'open'
  if (canChangeProperty === false) return 'locked'
  return 'unknown'
}

export function formatChangeDeadline(iso: string | null | undefined): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function changeWindowCopy(
  canChangeProperty: boolean | undefined,
  changePropertyUntil: string | null | undefined
): string | null {
  const visibility = propertyChangeVisibility(canChangeProperty)
  if (visibility === 'open') {
    const when = formatChangeDeadline(changePropertyUntil)
    return when
      ? `Puedes cambiar este inmueble hasta el ${when}.`
      : 'Puedes cambiar este inmueble durante 48 horas.'
  }
  if (visibility === 'locked') {
    return 'Ya pasaron 48 h. Si no es este inmueble, escríbele a tu agente.'
  }
  return null
}
