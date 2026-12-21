/**
 * Ids that may travel in a core path (cuid / uuid / short codes). Same rule as
 * `isNotificationId`: anything else (`..`, `/`, spaces, empty, > 64) never reaches the core.
 */
export function isPortalId(raw: string | null | undefined): raw is string {
  return typeof raw === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(raw)
}
