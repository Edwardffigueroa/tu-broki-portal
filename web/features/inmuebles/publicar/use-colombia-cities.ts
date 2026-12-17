'use client'

import { useEffect, useMemo, useState } from 'react'

export function normalizeLocationText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

export const PINNED_DEPARTMENTS = [
  'Valle del Cauca',
  'Risaralda',
  'Caldas',
  'Quindío',
  'Chocó',
]

export const PINNED_CITIES = [
  'Cali',
  'Pereira',
  'Manizales',
  'Armenia',
  'Quibdó',
  'Jamundí',
  'Calarcá',
]

export function pinFirst<T extends { value: string; label: string }>(
  options: T[],
  pinnedLabels: string[]
): T[] {
  const used = new Set<string>()
  const head: T[] = []
  for (const label of pinnedLabels) {
    const key = normalizeLocationText(label)
    const found = options.find(
      (opt) =>
        normalizeLocationText(opt.label) === key || normalizeLocationText(opt.value) === key
    )
    if (!found) continue
    const id = normalizeLocationText(found.value)
    if (used.has(id)) continue
    used.add(id)
    head.push(found)
  }
  const rest = options
    .filter((opt) => !used.has(normalizeLocationText(opt.value)))
    .sort((a, b) => a.label.localeCompare(b.label, 'es'))
  return [...head, ...rest]
}

function titleCase(value: string) {
  const lowerWords = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'el'])
  return value
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((word, index) => {
      const normalized = word.trim()
      if (index !== 0 && lowerWords.has(normalized)) return normalized
      return normalized.charAt(0).toUpperCase() + normalized.slice(1)
    })
    .join(' ')
}

export function useColombiaCities() {
  const [citiesByDepartment, setCitiesByDepartment] = useState<Record<string, string[]>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isActive = true

    fetch(
      'https://raw.githubusercontent.com/RafaelRamosR/dane-codigos-municipios/main/resources/source_data.json'
    )
      .then((res) => {
        if (!res.ok) throw new Error('No se pudo cargar la lista de ciudades')
        return res.json() as Promise<Array<{ departamento: string; municipio: string }>>
      })
      .then((rows) => {
        if (!isActive) return
        const nextMap: Record<string, Set<string>> = {}
        rows.forEach((row) => {
          const dept = titleCase(row.departamento || '')
          const muni = titleCase(row.municipio || '')
          if (!dept || !muni) return
          if (!nextMap[dept]) nextMap[dept] = new Set<string>()
          nextMap[dept].add(muni)
        })
        const next: Record<string, string[]> = {}
        Object.entries(nextMap).forEach(([dept, cities]) => {
          next[dept] = Array.from(cities).sort((a, b) => a.localeCompare(b, 'es'))
        })
        setCitiesByDepartment(next)
      })
      .catch((e: unknown) => {
        if (!isActive) return
        setError(e instanceof Error ? e.message : 'Error cargando ciudades')
      })
      .finally(() => {
        if (!isActive) return
        setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  const departmentOptions = useMemo(() => {
    const sorted = Object.keys(citiesByDepartment)
      .sort((a, b) => a.localeCompare(b, 'es'))
      .map((d) => ({ value: d, label: d }))
    return pinFirst(sorted, PINNED_DEPARTMENTS)
  }, [citiesByDepartment])

  return { citiesByDepartment, departmentOptions, isLoading, error }
}
