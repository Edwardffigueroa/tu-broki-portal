'use client'

import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { cn } from '@/shared/lib/utils'
import { CatalogOfferCard, type OfferOwnership } from './catalog-offer-card'
import { ListingEmbedHost } from './listing-embed-host'
import {
  CATALOG_SECTIONS,
  getCatalogSection,
  sectionHref,
  type CatalogSection,
} from './catalog-sections'
import { OfferCta } from './offer-cta'
import { withInmueble } from './paths'
import { propertyShortLabel } from './present'
import { PropertyFilterPills } from './property-filter-pills'
import { ownedOffers, sectionEntries, type SectionEntry } from './section-entries'
import { ServiceTrackCard } from './service-track-card'
import { collectAllOwnerRows, useOwnerServices } from './use-owner-services'
import { useMyServices } from '@/web/use-queries/hooks/use-checkout'

export function ServicioSeccionPage({ slug }: { slug: string }) {
  const section = getCatalogSection(slug)
  if (!section) return null
  return <SeccionContent section={section} />
}

function SeccionContent({ section }: { section: CatalogSection }) {
  const { items, pathname, filterId, loadingProps, loadingServices, bundles } = useOwnerServices()
  const myServices = useMyServices()
  // Paid services without a property are "Ya contratado" too (shown under "Todos").
  const { current, history } = collectAllOwnerRows(bundles, myServices.data?.unlinked ?? [])

  const sectionCurrent = sectionEntries(current, section.slug)
  const sectionHistory = sectionEntries(history, section.slug)

  const byFilter = (entry: SectionEntry) =>
    filterId === 'all' || entry.track.propertyId === filterId
  const shownCurrent = sectionCurrent.filter(byFilter)
  const shownHistory = sectionHistory.filter(byFilter)

  const counts = new Map<string, number>()
  for (const entry of sectionCurrent) {
    counts.set(entry.track.propertyId, (counts.get(entry.track.propertyId) ?? 0) + 1)
  }
  const owned = ownedOffers(sectionCurrent)

  const selectedProperty = filterId === 'all' ? null : (items.find((p) => p.id === filterId) ?? null)
  const propertyLabel = selectedProperty ? propertyShortLabel(selectedProperty) : null
  const loading = loadingProps || loadingServices || myServices.isLoading

  const ownershipFor = (offerId: string): OfferOwnership => {
    const ownedIn = owned.get(offerId) ?? []
    return {
      labels: ownedIn.map((item) => item.label),
      blocked: filterId !== 'all' && ownedIn.some((item) => item.propertyId === filterId),
    }
  }
  const [singleOffer] = section.offers
  const showCards = section.offers.length > 1

  return (
    <ListingEmbedHost>
    <div className="flex w-full flex-col gap-5">
      <nav aria-label="Secciones de servicios" className="flex flex-col gap-3">
        <Link
          href={withInmueble('/servicios', filterId)}
          className="inline-flex w-fit items-center gap-1 text-[12px] font-semibold text-primary"
        >
          <Icon name="arrow_back_ios_new" size={14} />
          Servicios contratados
        </Link>
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:hidden">
          {CATALOG_SECTIONS.map((item) => (
            <Link
              key={item.slug}
              href={sectionHref(item.slug, filterId)}
              aria-current={item.slug === section.slug ? 'page' : undefined}
              className={cn(
                'shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors',
                item.slug === section.slug
                  ? 'bg-primary-fixed text-primary'
                  : 'bg-white text-on-surface-variant shadow-sm',
              )}
            >
              {item.title}
            </Link>
          ))}
        </div>
      </nav>

      <section className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm',
              section.iconTone,
            )}
          >
            <Icon name={section.icon} size={26} />
          </div>
          <h2 className="text-[20px] font-semibold tracking-tight text-on-surface">{section.title}</h2>
        </div>
        <p className="text-[14px] leading-relaxed text-on-surface-variant">{section.summary}</p>
        {section.points.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {section.points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-[13px] text-on-surface">
                <Icon name="check_circle" className="mt-0.5 shrink-0 text-primary" size={16} filled />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {showCards ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {section.offers.map((offer) => (
              <CatalogOfferCard
                key={offer.id}
                offer={offer}
                fullText
                bordered
                propertyLabel={propertyLabel}
                ownership={ownershipFor(offer.id)}
              />
            ))}
          </div>
        ) : singleOffer ? (
          <OfferCta
            offer={singleOffer}
            propertyLabel={propertyLabel}
            propertyId={filterId === 'all' ? null : filterId}
            ownership={ownershipFor(singleOffer.id)}
          />
        ) : null}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="seccion-contratados">
        <div className="flex items-center gap-2 px-1">
          <h3 id="seccion-contratados" className="text-[17px] font-extrabold text-on-surface">
            Ya contratado
          </h3>
          <span className="rounded-full bg-secondary-fixed px-2.5 py-0.5 text-[10px] font-bold text-[#2f2ebe]">
            {shownCurrent.length}
          </span>
        </div>

        <PropertyFilterPills
          properties={items}
          filterId={filterId}
          counts={counts}
          basePath={pathname}
        />

        {loading ? (
          <Skeleton className="h-28 w-full rounded-2xl" />
        ) : shownCurrent.length > 0 ? (
          shownCurrent.map((entry) => (
            <EntryCard key={entry.key} entry={entry} />
          ))
        ) : (
          <p className="rounded-2xl bg-white/70 p-4 text-[13px] text-on-surface-variant">
            Todavía no tienes {section.emptyNoun}
            {propertyLabel ? ` en ${propertyLabel}` : ''}. Puedes sumarlo en la tarjeta de arriba.
          </p>
        )}

        {!loading && shownHistory.length > 0 ? (
          <div className="flex flex-col gap-3 pt-1">
            <h4 className="px-1 text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
              Historial
            </h4>
            {shownHistory.map((entry) => (
              <EntryCard key={entry.key} entry={entry} />
            ))}
          </div>
        ) : null}
      </section>

    </div>
    </ListingEmbedHost>
  )
}

function EntryCard({ entry }: { entry: SectionEntry }) {
  return (
    <ServiceTrackCard
      track={entry.track}
      propertyLabel={entry.label}
      href={entry.href}
      parentTitle={entry.parentTitle}
    />
  )
}
