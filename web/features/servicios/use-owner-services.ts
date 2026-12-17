'use client'

import { useEffect, useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQueries } from '@tanstack/react-query'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import {
  fetchOwnerPropertyServices,
  ownerServiceTracksQueryKey,
  type LegacyServiceCard,
  type OwnerPropertyServices,
} from '@/web/use-queries/fetch-owner-service-tracks'
import { INMUEBLE_PARAM } from './paths'
import { propertyShortLabel } from './present'
import { collectPaymentRows, UNLINKED_PROPERTY_LABEL, type PaymentRow } from './payment-state'
import type { OwnerServiceTrack } from './types'

export type TrackRow = { track: OwnerServiceTrack; label: string }

/**
 * Splits the owner's tracks into services in progress, history, legacy cards
 * and unpaid purchases (`payments`). An unpaid purchase is never "en curso".
 */
export function collectOwnerServices(
  bundles: readonly OwnerPropertyServices[],
  unlinked: readonly OwnerServiceTrack[] = [],
) {
  const current: TrackRow[] = []
  const history: TrackRow[] = []
  const legacy: LegacyServiceCard[] = []
  const labelled: Array<{ tracks: OwnerServiceTrack[]; label: string }> = []
  for (const bundle of bundles) {
    const label = propertyShortLabel(bundle.property)
    labelled.push({ tracks: bundle.tracks, label })
    for (const track of bundle.tracks) {
      if (track.payment) continue
      if (track.isHistorical) history.push({ track, label })
      else current.push({ track, label })
    }
    legacy.push(...bundle.legacyCards.map((card) => ({ ...card, propertyLabel: label })))
  }
  const payments: PaymentRow[] = collectPaymentRows(labelled, unlinked)
  return { current, history, legacy, payments }
}

/**
 * Same split as `collectOwnerServices`, but the paid services with no property
 * linked yet are also rows (label "Sin inmueble vinculado"). Use it where the
 * page has no separate "sin inmueble" block, e.g. a catalog section's
 * "Ya contratado" — otherwise a purchase made before adding the property never
 * shows up there (ops-18 P4).
 */
export function collectAllOwnerRows(
  bundles: readonly OwnerPropertyServices[],
  unlinked: readonly OwnerServiceTrack[] = [],
) {
  const base = collectOwnerServices(bundles, unlinked)
  const current = [...base.current]
  const history = [...base.history]
  for (const track of unlinked) {
    if (track.payment) continue
    const row = { track, label: UNLINKED_PROPERTY_LABEL }
    if (track.isHistorical) history.push(row)
    else current.push(row)
  }
  return { ...base, current, history }
}

/** Inmuebles del dueño + servicios de cada uno + filtro `?inmueble=` validado (compartido por todas las pantallas de Servicios). */
export function useOwnerServices() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { data: properties, isLoading: loadingProps } = useProperties()
  const items = useMemo(() => properties ?? [], [properties])
  const rawFilter = searchParams.get(INMUEBLE_PARAM)
  const filterId = rawFilter && items.some((p) => p.id === rawFilter) ? rawFilter : 'all'

  useEffect(() => {
    if (!rawFilter || loadingProps) return
    if (items.some((p) => p.id === rawFilter)) return
    router.replace(pathname, { scroll: false })
  }, [rawFilter, items, loadingProps, router, pathname])

  const queries = useQueries({
    queries: items.map((p) => ({
      queryKey: ownerServiceTracksQueryKey(p.id),
      queryFn: () => fetchOwnerPropertyServices(p),
      enabled: items.length > 0,
      staleTime: 30_000,
    })),
  })

  const loadingServices = items.length > 0 && queries.some((q) => q.isLoading)
  const bundles = queries.flatMap((q) => (q.data ? [q.data] : []))

  return { items, pathname, filterId, loadingProps, loadingServices, bundles }
}
