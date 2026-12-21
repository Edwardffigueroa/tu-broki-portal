'use client'

import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import type { OwnerProperty } from '@/shared/types/portal'
import { currentTrackCount } from '@/web/use-queries/fetch-owner-service-tracks'
import { CATALOG_INDIVIDUAL, CATALOG_PACKAGE, waAsesorHref } from './catalog'
import { CatalogOfferCard } from './catalog-offer-card'
import { ListingEmbedHost } from './listing-embed-host'
import { CATALOG_SECTIONS, sectionHref, type CatalogSectionSlug } from './catalog-sections'
import { propertyShortLabel } from './present'
import { PropertyFilterPills } from './property-filter-pills'
import { ownedSectionCount } from './section-entries'
import { SectionTiles } from './section-tiles'
import { LegacyServiceCardView, ServiceTrackCard } from './service-track-card'
import { collectOwnerServices, useOwnerServices } from './use-owner-services'
import { UnlinkedServicesSection } from './unlinked-services-section'
import { PendingPaymentsSection } from './pending-payments-section'
import { useMyServices } from '@/web/use-queries/hooks/use-checkout'

export function ServiciosPage() {
  const { items, pathname, filterId, loadingProps, loadingServices, bundles } = useOwnerServices()
  const myServices = useMyServices()
  const unlinkedAll = filterId === 'all' ? (myServices.data?.unlinked ?? []) : []
  const { current, history, legacy, payments } = collectOwnerServices(bundles, unlinkedAll)
  const filteredPayments =
    filterId === 'all' ? payments : payments.filter((row) => row.track.propertyId === filterId)
  const agentByTrackId = new Map<string, string | null>()
  for (const c of myServices.data?.cases ?? []) {
    agentByTrackId.set(c.trackId, c.agent?.name ?? null)
  }

  const filteredCurrent =
    filterId === 'all' ? current : current.filter((row) => row.track.propertyId === filterId)
  const filteredHistory =
    filterId === 'all' ? history : history.filter((row) => row.track.propertyId === filterId)
  const filteredLegacy =
    filterId === 'all' ? legacy : legacy.filter((card) => card.propertyId === filterId)

  const unlinkedActive = unlinkedAll.filter((t) => !t.isHistorical && !t.payment)
  const unlinkedHistory = unlinkedAll
    .filter((t) => t.isHistorical && !t.payment)
    .map((track) => ({ track, label: 'Sin inmueble vinculado' }))
  const allHistory = [...filteredHistory, ...unlinkedHistory]

  const countsByProperty = new Map<string, number>()
  for (const bundle of bundles) {
    countsByProperty.set(bundle.property.id, currentTrackCount(bundle))
  }
  const visibleCount = filteredCurrent.length + filteredLegacy.length + unlinkedActive.length
  const showEmpty = visibleCount === 0 && allHistory.length === 0 && filteredPayments.length === 0
  const loadingAll = loadingProps || loadingServices || (filterId === 'all' && myServices.isLoading)

  // Lo pagado sin inmueble vinculado también cuenta (solo en "Todos"), como en el menú.
  const sectionRows = [
    ...filteredCurrent,
    ...unlinkedActive.map((track) => ({ track, label: 'Sin inmueble vinculado' })),
  ]
  const sectionCounts: Partial<Record<CatalogSectionSlug, number>> = {}
  for (const section of CATALOG_SECTIONS) {
    sectionCounts[section.slug] = ownedSectionCount(sectionRows, section.slug)
  }

  return (
    <ListingEmbedHost>
    <div className="flex w-full flex-col gap-5">
      <PropertyFilterPills
        properties={items}
        filterId={filterId}
        counts={countsByProperty}
        basePath={pathname}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-[20px] font-semibold tracking-tight text-on-surface">
            Servicios contratados
          </h2>
          <span className="shrink-0 rounded-full bg-secondary-fixed px-2.5 py-0.5 text-[10px] font-bold text-[#2f2ebe]">
            {visibleCount} en curso
          </span>
        </div>
        {allHistory.length > 0 ? (
          <a
            href="#historial"
            className="flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-primary transition hover:text-primary-container"
          >
            Historial
            <Icon name="chevron_right" size={16} />
          </a>
        ) : (
          <a
            href={waAsesorHref('Hola, quiero revisar el historial de mis servicios')}
            target="_blank"
            rel="noreferrer"
            className="flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-primary transition hover:text-primary-container"
          >
            Historial
            <Icon name="chevron_right" size={16} />
          </a>
        )}
      </div>

      {!loadingAll ? (
        <PendingPaymentsSection
          rows={filteredPayments}
          isError={filterId === 'all' && myServices.isError}
          onRetryLoad={() => void myServices.refetch()}
        />
      ) : null}

      {filterId === 'all' ? <UnlinkedServicesSection tracks={unlinkedActive} /> : null}

      {loadingAll ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : showEmpty ? (
        <EmptyServices filterId={filterId} properties={items} />
      ) : (
        <div className="flex flex-col gap-4">
          {filteredCurrent.map(({ track, label }) => (
            <ServiceTrackCard
              key={track.id}
              track={track}
              propertyLabel={label}
              agentName={agentByTrackId.get(track.id) ?? null}
            />
          ))}
          {filteredLegacy.map((card) => (
            <LegacyServiceCardView key={card.id} card={card} />
          ))}
        </div>
      )}

      {allHistory.length > 0 ? (
        <section id="historial" className="flex flex-col gap-3 pt-2">
          <h3 className="px-1 text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
            Historial
          </h3>
          {allHistory.map(({ track, label }) => (
            <ServiceTrackCard
              key={track.id}
              track={track}
              propertyLabel={label}
              agentName={agentByTrackId.get(track.id) ?? null}
            />
          ))}
        </section>
      ) : null}

      <SectionTiles propertyId={filterId} counts={sectionCounts} />

      <div className="pt-1">
        <a
          href={waAsesorHref('Hola, quiero contratar un servicio de TuBroki')}
          target="_blank"
          rel="noreferrer"
          className="motion-press motion-lift flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-container via-primary to-secondary px-6 py-4 text-[17px] font-semibold text-white shadow-[0_12px_28px_rgba(79,70,229,0.32)] hover:shadow-[0_16px_36px_rgba(79,70,229,0.4)]"
        >
          <Icon name="add_circle" size={24} />
          <span>+ Contratar servicio</span>
        </a>
      </div>
    </div>
    </ListingEmbedHost>
  )
}

function EmptyServices({
  filterId,
  properties,
}: {
  filterId: string
  properties: OwnerProperty[]
}) {
  const filteredProp = filterId === 'all' ? null : (properties.find((p) => p.id === filterId) ?? null)

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-2xl bg-white p-6 text-center shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary-fixed/20 via-transparent to-transparent" />
        <div className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-container/15 text-secondary">
          <Icon name="inventory_2" size={28} />
        </div>
        <h3 className="relative text-[17px] font-bold text-on-surface">
          {filteredProp
            ? `Sin servicios en ${propertyShortLabel(filteredProp)}`
            : 'Aún no tienes servicios contratados'}
        </h3>
        <p className="relative mx-auto mt-1 max-w-sm text-[13px] text-on-surface-variant">
          Elige el paquete completo o arma tu proceso a la carta. Tarifas fijas; tú decides qué necesitas.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <p className="px-1 text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
          Recomendado para empezar
        </p>
        <CatalogOfferCard
          offer={CATALOG_PACKAGE}
          emphasize
          propertyLabel={filteredProp ? propertyShortLabel(filteredProp) : null}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="px-1">
          <p className="text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
            O servicios individuales
          </p>
          <p className="mt-0.5 text-[12px] text-on-surface-variant">
            Contrata solo lo que necesitas, cuando lo necesitas.{' '}
            <Link
              href={sectionHref('publicaciones')}
              className="font-semibold text-primary"
            >
              Ver por tipo de servicio
            </Link>
          </p>
        </div>
        {CATALOG_INDIVIDUAL.map((c) => (
          <CatalogOfferCard
            key={c.id}
            offer={c}
            propertyLabel={filteredProp ? propertyShortLabel(filteredProp) : null}
          />
        ))}
      </div>
    </div>
  )
}
