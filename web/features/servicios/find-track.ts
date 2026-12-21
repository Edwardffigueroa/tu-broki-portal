import type { OwnerProperty } from '@/shared/types/portal'
import { childAsTrack } from './section-entries'
import { trackMatchesId } from './track-id'
import type { OwnerServiceChild, OwnerServiceTrack } from './types'

type Bundle = { property: OwnerProperty; tracks: readonly OwnerServiceTrack[] }

export type FoundServicioTrack = {
  track: OwnerServiceTrack
  property: OwnerProperty
  /** Package title when the track is a piece inside a package. */
  parentTitle: string | null
}

/**
 * Track for `/servicios/...`: first-level tracks win; then children of packages
 * (póliza / Te Cuida), shaped as a track so the detail page can render them.
 */
export function findServicioTrack(
  bundles: readonly Bundle[],
  trackId: string,
): FoundServicioTrack | null {
  for (const bundle of bundles) {
    const track = bundle.tracks.find((item) => trackMatchesId(item.id, trackId))
    if (track) return { track, property: bundle.property, parentTitle: null }
  }
  for (const bundle of bundles) {
    for (const parent of bundle.tracks) {
      const child = (parent.children ?? []).find((item) => trackMatchesId(item.id, trackId))
      if (child) {
        return { track: childAsTrack(child, parent), property: bundle.property, parentTitle: parent.title }
      }
    }
  }
  return null
}

export type FoundTeCuida = {
  /** Track (or package child shaped as a track) that carries the activation steps. */
  track: OwnerServiceTrack
  property: OwnerProperty
  parentTitle: string | null
  child: OwnerServiceChild | null
}

/** The Te Cuida track or package child whose administration is `administrationId`. */
export function findTeCuidaTrack(
  bundles: readonly Bundle[],
  administrationId: string,
): FoundTeCuida | null {
  for (const bundle of bundles) {
    for (const track of bundle.tracks) {
      if (track.teCuida?.administrationId === administrationId) {
        return { track, property: bundle.property, parentTitle: null, child: null }
      }
      const child = (track.children ?? []).find(
        (item) => item.teCuida?.administrationId === administrationId,
      )
      if (child) {
        return {
          track: childAsTrack(child, track),
          property: bundle.property,
          parentTitle: track.title,
          child,
        }
      }
    }
  }
  return null
}
