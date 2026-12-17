import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { LISTING_PUBLISH_PATH } from '@/shared/lib/listing-catalog'
import { cn } from '@/shared/lib/utils'
import { type CatalogOffer, offerWaMessage, waAsesorHref } from './catalog'
import { useListingEmbed } from './listing-embed-host'

function priceLabel(price: string) {
  if (price === 'Gratis' || price.startsWith('Póliza')) return 'Precio'
  if (price.includes('/mes')) return 'Tarifa mensual'
  return 'Tarifa fija'
}

export type OfferOwnership = {
  /** Inmuebles donde ya lo tienes contratado. */
  labels: string[]
  /** Ya lo tienes en el inmueble filtrado: no se ofrece de nuevo. */
  blocked: boolean
}

export function CatalogOfferCard({
  offer,
  emphasize = false,
  fullText = false,
  bordered = false,
  propertyLabel,
  ownership,
}: {
  offer: CatalogOffer
  emphasize?: boolean
  /** Muestra la descripción completa (páginas de sección) en vez de recortarla. */
  fullText?: boolean
  /** Para usarla sobre una superficie blanca: borde en vez de sombra. */
  bordered?: boolean
  /** Si hay un inmueble filtrado, el mensaje a tu asesor ya lo menciona. */
  propertyLabel?: string | null
  /** Si ya lo tienes, la card lo dice en vez de invitarte a pagarlo otra vez. */
  ownership?: OfferOwnership
}) {
  const message = offerWaMessage(offer, propertyLabel)
  const blocked = Boolean(ownership?.blocked)
  const ownedElsewhere = !blocked && ownership && ownership.labels.length > 0
  const listingEmbed = useListingEmbed()
  const opensListing = !blocked && offer.inAppAction === 'publicar-gratis'
  const checkoutHref = !blocked && offer.checkoutPath ? offer.checkoutPath : null
  const inAppHref = opensListing && !listingEmbed ? LISTING_PUBLISH_PATH : checkoutHref
  const interactive = Boolean(opensListing || inAppHref)

  const cardClass = cn(
    'flex flex-col gap-2 rounded-2xl bg-white p-4',
    bordered
      ? 'ring-1 ring-indigo-100'
      : 'shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]',
    emphasize && 'ring-1 ring-primary/15',
    blocked && 'opacity-90',
    interactive && 'transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(79,70,229,0.16)]',
  )

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm',
              offer.iconTone,
            )}
          >
            <Icon name={offer.icon} size={26} />
          </div>
          <div className="min-w-0">
            <span className="mb-0.5 inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-on-surface-variant">
              {offer.tag}
            </span>
            <p className="text-[17px] font-semibold leading-snug text-on-surface">{offer.title}</p>
            <p
              className={cn(
                'mt-1 text-[12px] leading-relaxed text-on-surface-variant',
                !emphasize && !fullText && 'line-clamp-3',
              )}
            >
              {offer.subtitle}
            </p>
          </div>
        </div>
        {blocked ? (
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
          >
            <Icon name="check" size={18} />
          </span>
        ) : interactive ? (
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-primary"
          >
            <Icon name={opensListing && listingEmbed ? 'edit_note' : 'north_east'} size={18} />
          </span>
        ) : (
          <a
            href={waAsesorHref(message)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Hablar con un asesor sobre ${offer.title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-primary transition hover:bg-[#e6e8ee]"
            onClick={(event) => event.stopPropagation()}
          >
            <Icon name="north_east" size={18} />
          </a>
        )}
      </div>
      {ownedElsewhere ? (
        <p className="px-1 text-[11px] font-semibold text-emerald-700">
          Ya lo tienes en {ownership.labels.join(', ')}. Puedes sumarlo en otro inmueble.
        </p>
      ) : null}
      <div className="mt-auto flex items-center justify-between gap-2 rounded-xl bg-muted/70 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Icon name="payments" className="shrink-0 text-secondary" size={18} />
          <div className="flex min-w-0 flex-col">
            <span className="text-[10px] font-semibold text-on-surface-variant">
              {priceLabel(offer.price)}
            </span>
            <span className="text-[12px] font-bold text-on-surface">{offer.price}</span>
            {offer.priceNote ? (
              <span className="text-[10px] font-medium text-on-surface-variant">{offer.priceNote}</span>
            ) : null}
          </div>
        </div>
        {blocked ? (
          <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            Ya lo tienes
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
            Disponible
          </span>
        )}
      </div>
    </>
  )

  if (opensListing && listingEmbed) {
    return (
      <button
        type="button"
        onClick={listingEmbed.open}
        className={cn(cardClass, 'w-full cursor-pointer text-left')}
        aria-label={offer.title}
      >
        {body}
      </button>
    )
  }

  if (inAppHref) {
    return (
      <Link href={inAppHref} className={cardClass} aria-label={offer.title}>
        {body}
      </Link>
    )
  }

  return <div className={cardClass}>{body}</div>
}
