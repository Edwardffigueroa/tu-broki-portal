'use client'

import { useQueries } from '@tanstack/react-query'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import { useMyServices } from '@/web/use-queries/hooks/use-checkout'
import {
  currentTrackCount,
  pendingPaymentCount,
  fetchOwnerPropertyServices,
  ownerServiceTracksQueryKey,
  type OwnerPropertyServices,
} from '@/web/use-queries/fetch-owner-service-tracks'

/**
 * Same key + shape as ServiciosPage — count via `select`, never cache a bare number.
 */
export function useOwnerServiceCount() {
  const { data: properties } = useProperties()
  const items = properties ?? []
  const myServices = useMyServices()

  const queries = useQueries({
    queries: items.map((p) => ({
      queryKey: ownerServiceTracksQueryKey(p.id),
      queryFn: () => fetchOwnerPropertyServices(p),
      select: (bundle: OwnerPropertyServices) => ({
        services: currentTrackCount(bundle),
        payments: pendingPaymentCount(bundle),
      }),
      enabled: items.length > 0,
      staleTime: 30_000,
    })),
  })

  const unlinked = myServices.data?.unlinked ?? []
  const unlinkedCount = unlinked.filter((t) => !t.isHistorical && !t.payment).length
  const unlinkedPayments = unlinked.filter((t) => t.payment && t.payment.status !== 'refunded').length
  const count = queries.reduce((sum, q) => sum + (q.data?.services ?? 0), 0) + unlinkedCount
  /** Purchases started and not paid (pending or declined): the shell shows a dot. */
  const pendingPayments = queries.reduce((sum, q) => sum + (q.data?.payments ?? 0), 0) + unlinkedPayments
  const isLoading = (items.length > 0 && queries.some((q) => q.isLoading)) || myServices.isLoading

  return { count, pendingPayments, isLoading }
}
