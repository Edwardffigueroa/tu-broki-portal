'use client'

import { useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import {
  fetchOwnerPropertyServices,
  ownerServiceTracksQueryKey,
} from '@/web/use-queries/fetch-owner-service-tracks'
import { CATALOG_SECTIONS, type CatalogSectionSlug } from './catalog-sections'
import { ownedSectionCount, ownedTotalCount } from './section-entries'
import { collectAllOwnerRows } from './use-owner-services'
import { useMyServices } from '@/web/use-queries/hooks/use-checkout'

export type SectionCounts = Record<CatalogSectionSlug, number>

/**
 * Servicios contratados por sección, para el menú lateral.
 * Misma query key que `useOwnerServices` (comparte caché); `inmuebleId` es el filtro `?inmueble=`.
 * Cuenta también lo pagado que aún no tiene inmueble vinculado (como la página de la sección);
 * con un inmueble filtrado esas compras no cuentan, igual que en la lista.
 */
export function useSectionCounts({
  inmuebleId,
  enabled,
}: {
  inmuebleId: string | null
  enabled: boolean
}) {
  const { data: properties } = useProperties()
  const items = useMemo(() => properties ?? [], [properties])

  const queries = useQueries({
    queries: items.map((p) => ({
      queryKey: ownerServiceTracksQueryKey(p.id),
      queryFn: () => fetchOwnerPropertyServices(p),
      enabled: enabled && items.length > 0,
      staleTime: 30_000,
    })),
  })

  const myServices = useMyServices()
  const bundles = queries.flatMap((q) => (q.data ? [q.data] : []))
  const { current } = collectAllOwnerRows(bundles, enabled ? (myServices.data?.unlinked ?? []) : [])
  const rows = inmuebleId ? current.filter((row) => row.track.propertyId === inmuebleId) : current

  const counts = {} as SectionCounts
  for (const section of CATALOG_SECTIONS) counts[section.slug] = ownedSectionCount(rows, section.slug)

  const isLoading = enabled && ((items.length > 0 && queries.some((q) => q.isLoading)) || myServices.isLoading)
  return { counts, total: ownedTotalCount(rows), isLoading }
}
