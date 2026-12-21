/**
 * Copia local de los cambios sin guardar de la ficha (como el borrador de la landing).
 * Solo vive en este navegador y se borra al guardar o descartar.
 */
import type { FichaValues } from './ficha-values'

const PREFIX = 'tubroki:ficha-backup:'
/** Older copies are ignored. */
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 14

export type FichaBackup = { savedAt: number; values: Partial<FichaValues> }

export function fichaBackupKey(propertyId: string | null, caseId: string | null): string {
  return `${PREFIX}${propertyId ?? `nuevo:${caseId ?? 'sin-caso'}`}`
}

export function readFichaBackup(key: string, now = Date.now()): FichaBackup | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as FichaBackup
    if (!parsed || typeof parsed.savedAt !== 'number' || typeof parsed.values !== 'object') return null
    if (now - parsed.savedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(key)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function writeFichaBackup(key: string, values: Partial<FichaValues>) {
  try {
    window.localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), values }))
  } catch {
    // Storage full or blocked: the backup is best effort.
  }
}

export function clearFichaBackup(key: string) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

/** Only the changed fields, so a restore never overwrites newer saved data elsewhere. */
export function changedValues(
  values: FichaValues,
  dirty: Partial<Record<keyof FichaValues, unknown>>
): Partial<FichaValues> {
  const out: Partial<FichaValues> = {}
  for (const key of Object.keys(dirty) as (keyof FichaValues)[]) {
    if (!dirty[key]) continue
    ;(out as Record<string, unknown>)[key] = values[key]
  }
  return out
}

export function backupAge(savedAt: number, now = Date.now()): string {
  const minutes = Math.max(1, Math.round((now - savedAt) / 60000))
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `hace ${hours} h`
  const days = Math.round(hours / 24)
  return days === 1 ? 'ayer' : `hace ${days} días`
}
