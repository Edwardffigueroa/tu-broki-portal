import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { type CatalogOffer, offerWaMessage, waAsesorHref } from './catalog'
import type { OfferOwnership } from './catalog-offer-card'

/** Precio + botón de contratar, dentro de la tarjeta principal de una sección con una sola oferta. */
export function OfferCta({
  offer,
  propertyLabel,
  propertyId,
  ownership,
}: {
  offer: CatalogOffer
  propertyLabel?: string | null
  /** Filtered property: preselected in the checkout. */
  propertyId?: string | null
  ownership?: OfferOwnership
}) {
  const blocked = Boolean(ownership?.blocked)
  const ownedElsewhere = !blocked && ownership && ownership.labels.length > 0
  const priceLabel = offer.price.includes('/mes') ? 'Tarifa mensual' : 'Tarifa fija'

  return (
    <div className="flex flex-col gap-2 border-t border-indigo-50 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Icon name="payments" className="shrink-0 text-secondary" size={22} />
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-on-surface-variant">{priceLabel}</span>
            <span className="text-[16px] font-extrabold leading-tight text-on-surface">{offer.price}</span>
            {offer.priceNote ? (
              <span className="text-[11px] font-medium text-on-surface-variant">{offer.priceNote}</span>
            ) : null}
          </div>
        </div>

        {blocked ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-2 text-[13px] font-bold text-emerald-700">
            <Icon name="check_circle" size={18} filled />
            Ya lo tienes en este inmueble
          </span>
        ) : offer.checkoutPath ? (
          <Link
            href={propertyId ? `${offer.checkoutPath}?inmueble=${encodeURIComponent(propertyId)}` : offer.checkoutPath}
            className="motion-press motion-lift inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary-container via-primary to-secondary px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)] hover:shadow-[0_12px_28px_rgba(79,70,229,0.4)]"
          >
            Contratar
            <Icon name="arrow_forward" size={16} />
          </Link>
        ) : (
          <a
            href={waAsesorHref(offerWaMessage(offer, propertyLabel))}
            target="_blank"
            rel="noreferrer"
            className="motion-press motion-lift inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary-container via-primary to-secondary px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)] hover:shadow-[0_12px_28px_rgba(79,70,229,0.4)]"
          >
            Contratar
            <Icon name="north_east" size={16} />
          </a>
        )}
      </div>
      {ownedElsewhere ? (
        <p className="text-[11px] font-semibold text-emerald-700">
          Ya lo tienes en {ownership.labels.join(', ')}. Puedes sumarlo en otro inmueble.
        </p>
      ) : null}
    </div>
  )
}
