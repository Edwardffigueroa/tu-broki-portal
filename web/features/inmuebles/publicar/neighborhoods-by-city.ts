import data from './neighborhoods-priority.json'

export const NEIGHBORHOODS_BY_CITY = data as Record<string, string[]>

function foldCity(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

export function neighborhoodsForCity(city: string): string[] {
  if (!city.trim()) return []
  return NEIGHBORHOODS_BY_CITY[foldCity(city)] ?? []
}
