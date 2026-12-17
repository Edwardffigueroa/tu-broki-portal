'use client'

import { useQueries } from '@tanstack/react-query'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import { useMyServices } from '@/web/use-queries/hooks/use-checkout'
import {
  fetchOwnerPropertyServices,
  ownerServiceTracksQueryKey,
} from '@/web/use-queries/fetch-owner-service-tracks'
import { collectPaymentRows, findOpenPaymentForOffer, type PaymentRow } from './payment-state'
import { propertyShortLabel } from './present'

/**
 * Unpaid purchases of the owner (all properties + no property). Same query
 * keys as Mis servicios, so it reads the cache when it is warm. Unlike
 * useOwnerServices it never touches the URL (safe on /contratar).
 */
export function usePendingPayments() {
  const { data: properties, isLoading: loadingProps } = useProperties()
  const items = properties ?? []
  const myServices = useMyServices()
  const queries = useQueries({
    queries: items.map((p) => ({
      queryKey: ownerServiceTracksQueryKey(p.id),
      queryFn: () => fetchOwnerPropertyServices(p),
      staleTime: 30_000,
    })),
  })
  const bundles = queries.flatMap((q) =>
    q.data ? [{ tracks: q.data.tracks, label: propertyShortLabel(q.data.property) }] : [],
  )
  const rows: PaymentRow[] = collectPaymentRows(bundles, myServices.data?.unlinked ?? [])
  const isLoading = loadingProps || myServices.isLoading || queries.some((q) => q.isLoading)
  return { rows, isLoading }
}

/** Pending/declined payment of this offer, if any (checkout banner). */
export function useOpenPaymentForOffer(offerId: string) {
  const { rows, isLoading } = usePendingPayments()
  return { row: findOpenPaymentForOffer(rows, offerId), isLoading }
}
