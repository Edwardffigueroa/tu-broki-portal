/**
 * Pure helpers for checkout status polling and property linking.
 * Kept free of React/Next imports so Jest (`node` env) can unit-test them directly.
 */

export type CheckoutStatusCode = 'pending' | 'approved' | 'declined' | 'refunded'

export const CHECKOUT_POLL_MS = 3000
export const CHECKOUT_POLL_LIMIT_MS = 60_000

export function checkoutPollInterval(
  data: { status: CheckoutStatusCode; caseId: string | null } | undefined,
  startedAt: number,
  now = Date.now()
): number | false {
  if (data && data.status !== 'pending' && !(data.status === 'approved' && !data.caseId)) return false
  if (now - startedAt > CHECKOUT_POLL_LIMIT_MS) return false
  return CHECKOUT_POLL_MS
}

export type LinkPropertyOption = {
  id: string
  label: string
  eligible: boolean
  reason: string | null
}

/** Offer used when a case predates `OwnerCaseInfo.offerId` (field absent). */
export const DEFAULT_LINK_OFFER_ID = 'gestion-completa'

/**
 * Which offer drives property eligibility in the link dialog:
 * `undefined` (older core, field absent) → the self-service offer; `null`
 * (product bought another way) → no offer, every property is listed and the
 * core validates on link.
 */
export function resolveLinkOfferId(offerId: string | null | undefined): string | null {
  if (offerId === undefined) return DEFAULT_LINK_OFFER_ID
  return offerId
}

/** Options without an offer: all properties selectable, the core decides on link. */
export function linkOptionsWithoutOffer(
  properties: ReadonlyArray<{ id: string; name?: string | null; address: string }>
): LinkPropertyOption[] {
  return properties.map((p) => ({
    id: p.id,
    label: p.name?.trim() || p.address,
    eligible: true,
    reason: null,
  }))
}

export function resolveInitialLinkProperty(
  properties: readonly LinkPropertyOption[],
  initialPropertyId?: string | null
): string | null {
  if (!initialPropertyId) return null
  const match = properties.find((p) => p.id === initialPropertyId && p.eligible)
  return match ? match.id : null
}

export function canConfirmLinkProperty(
  properties: readonly LinkPropertyOption[],
  selectedId: string | null,
  isPending: boolean
): boolean {
  if (isPending || !selectedId) return false
  return properties.some((p) => p.id === selectedId && p.eligible)
}
