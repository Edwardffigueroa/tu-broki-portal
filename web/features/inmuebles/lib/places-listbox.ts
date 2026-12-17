export type PlacesListboxAction =
  | { type: 'move'; index: number }
  | { type: 'choose' }
  | { type: 'close' }
  | { type: 'none' }

/** Keyboard contract for the Places listbox (Arrow / Enter / Escape). */
export function placesListboxKey(key: string, active: number, count: number): PlacesListboxAction {
  if (count < 1) return { type: 'none' }
  if (key === 'ArrowDown') return { type: 'move', index: Math.min(active + 1, count - 1) }
  if (key === 'ArrowUp') return { type: 'move', index: Math.max(active - 1, 0) }
  if (key === 'Enter') return { type: 'choose' }
  if (key === 'Escape') return { type: 'close' }
  return { type: 'none' }
}
