import { shouldPersistOnNext, type FichaStepId } from '@/web/features/inmuebles/ficha/ficha-steps'

/** @deprecated The ficha persists when leaving ubicación, not on the old third step. */
export type CreateWizardStep = 0 | 1 | 2

const STEP_BY_INDEX: FichaStepId[] = ['tipo', 'ubicacion', 'detalles']

export function canSubmitCreateDraft(step: CreateWizardStep): boolean {
  const id = STEP_BY_INDEX[step]
  return id ? shouldPersistOnNext(id, false) : false
}
