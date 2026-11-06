'use client'

import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { cn, formatCurrencyCop } from '@/shared/lib/utils'
import { catalogLabel, PROPERTY_TYPES } from '@/shared/lib/property-catalog-options'
import { statusLabel } from '@/web/features/inmuebles/lib/status-label'
import type { OwnerProperty } from '@/shared/types/portal'

type PropertyListCardProps = {
  property: OwnerProperty
  className?: string
}

function statusDotClass(status: OwnerProperty['status']) {
  switch (status) {
    case 'rented':
      return 'bg-emerald-500'
    case 'active':
      return 'bg-secondary-container'
    default:
      return 'bg-amber-500'
  }
}

function priceStickerClass(status: OwnerProperty['status']) {
  switch (status) {
    case 'rented':
      return 'from-primary to-indigo-500'
    case 'active':
      return 'from-secondary-container to-secondary'
    default:
      return 'from-amber-500 to-orange-400'
  }
}

function shortPrice(amount: number | null | undefined) {
  if (amount == null || amount <= 0) return '—'
  if (amount >= 1_000_000) {
    const m = amount / 1_000_000
    return `$${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)}M`
  }
  return formatCurrencyCop(amount).replace(/\s*COP$/, '').trim()
}

export function PropertyListCard({ property, className }: PropertyListCardProps) {
  const location = [property.neighborhood, property.city].filter(Boolean).join(', ')
  const typeLabel = catalogLabel(PROPERTY_TYPES, property.propertyType) ?? property.propertyType
  const title = property.name?.trim() || property.address

  return (
    <Link
      href={`/mis-inmuebles/${property.id}?seccion=resumen`}
      className={cn('block outline-none', className)}
    >
      <article className="bubble-shadow group relative flex w-full cursor-pointer flex-col rounded-[32px] border border-indigo-50/80 bg-white p-3 transition-shadow duration-[var(--duration-ui)] hover:shadow-[0_16px_36px_-10px_rgba(79,70,229,0.18)]">
        <div className="relative h-48 w-full overflow-hidden rounded-[26px] bg-gradient-to-br from-primary-fixed via-secondary-fixed to-muted">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 transition-opacity duration-500 group-hover:opacity-90" />
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <span className="flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-on-surface shadow-sm backdrop-blur-md">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  statusDotClass(property.status),
                  property.status === 'rented' && 'motion-live-dot'
                )}
              />
              {statusLabel(property.status)}
            </span>
            <span className="rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              {typeLabel}
            </span>
          </div>
          {property.verified ? (
            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-primary shadow-sm backdrop-blur-md">
              <Icon name="verified" size={19} filled />
            </span>
          ) : null}
          <div
            className={cn(
              'sticker-shadow absolute -bottom-1 right-3.5 z-10 flex h-16 w-16 translate-y-1/2 flex-col items-center justify-center rounded-full bg-gradient-to-tr text-white ring-4 ring-white',
              priceStickerClass(property.status)
            )}
          >
            <span className="text-[13px] font-extrabold leading-none">{shortPrice(property.rentalPrice)}</span>
            <span className="mt-0.5 text-[9px] font-bold leading-none text-white/80">/mes</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 px-2 pb-2 pt-5">
          <div className="pr-14">
            <h4 className="truncate text-[17px] font-extrabold tracking-tight text-on-surface">{title}</h4>
          </div>
          <p className="flex items-center gap-1 truncate text-[12px] font-medium text-on-surface-variant">
            <Icon name="location_on" className="text-primary/70" size={15} />
            {location || property.address}
          </p>
          <div className="mt-1 flex items-center justify-between border-t border-indigo-50 pt-2">
            <div className="flex items-center gap-2">
              {property.bedrooms != null ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant">
                  <Icon name="bed" size={14} /> {property.bedrooms} Hab
                </span>
              ) : null}
              {property.bathrooms != null ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant">
                  <Icon name="bathtub" size={14} /> {property.bathrooms} Baños
                </span>
              ) : property.area != null ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant">
                  <Icon name="square_foot" size={14} /> {property.area} m²
                </span>
              ) : null}
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-fixed text-primary transition-transform duration-[var(--duration-ui)] ease-[var(--ease-out)] group-hover:translate-x-1">
              <Icon name="arrow_forward" size={16} />
            </div>
          </div>
        </div>
      </article>
    </Link>
  )
}
