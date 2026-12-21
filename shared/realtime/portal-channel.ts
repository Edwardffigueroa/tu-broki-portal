/**
 * Private Supabase Realtime channel per owner. Must stay identical to the core
 * (`tu-broki-app/shared/realtime/portal-channel.ts`): the topic uses the
 * Supabase auth id so the RLS policy on `realtime.messages` can compare it
 * with `auth.uid()`.
 */
export const PORTAL_REALTIME_EVENT = 'notification.created'

export function portalOwnerTopic(authId: string): string {
  return `portal:${authId}`
}

/** Only ids: the portal refetches what it shows through the BFF. */
export type PortalRealtimePayload = {
  kind: string
  caseId?: string | null
  notificationId: string
}
