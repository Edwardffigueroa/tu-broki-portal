/** Create flow steps: 0 Tipo · 1 Ubicación · 2 Detalles */
export type CreateWizardStep = 0 | 1 | 2

/** Draft POST only allowed on the last step (guards Enter on earlier steps). */
export function canSubmitCreateDraft(step: CreateWizardStep): boolean {
  return step === 2
}
