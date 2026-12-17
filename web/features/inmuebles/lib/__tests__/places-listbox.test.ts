import { placesListboxKey } from '../places-listbox'

describe('placesListboxKey', () => {
  it('moves, chooses and closes', () => {
    expect(placesListboxKey('ArrowDown', 0, 3)).toEqual({ type: 'move', index: 1 })
    expect(placesListboxKey('ArrowUp', 0, 3)).toEqual({ type: 'move', index: 0 })
    expect(placesListboxKey('Enter', 1, 3)).toEqual({ type: 'choose' })
    expect(placesListboxKey('Escape', 1, 3)).toEqual({ type: 'close' })
  })

  it('does nothing without suggestions', () => {
    expect(placesListboxKey('ArrowDown', 0, 0)).toEqual({ type: 'none' })
  })
})
