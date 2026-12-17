/**
 * Pure helpers for the checkout form draft (sessionStorage, back from Wompi).
 * Free of React/Next so node Jest can test them.
 */

/** Radio value for "Lo agrego después" (no property yet). */
export const LATER = '__later__'

type PropertyOption = { id: string; eligible: boolean }

/**
 * Initial property choice: a valid saved draft wins, then a valid `?inmueble=`
 * hint. A choice that is no longer eligible (the property got the service,
 * changed line or was deleted) is dropped: '' when there are eligible
 * properties to pick from, LATER when there are none.
 */
export function resolveInitialPropertyChoice(
  properties: readonly PropertyOption[],
  draftChoice: string | null | undefined,
  hintedId: string | null | undefined,
): string {
  const isEligible = (id: string | null | undefined) =>
    Boolean(id) && properties.some((p) => p.id === id && p.eligible)
  const fallback = properties.some((p) => p.eligible) ? '' : LATER
  if (draftChoice === LATER) return LATER
  if (isEligible(draftChoice)) return draftChoice as string
  if (isEligible(hintedId)) return hintedId as string
  return fallback
}
