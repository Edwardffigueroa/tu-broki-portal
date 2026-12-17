'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/shared/components/ui/badge'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Icon } from '@/shared/components/ui/icon'
import { AnimatedProgress } from '@/shared/motion/animated-progress'
import { cn, formatCurrencyCop } from '@/shared/lib/utils'
import { propertyTypeLabel } from '@/shared/lib/property-catalog-options'
import type { OwnerProperty, PropertyFichaProgress } from '@/shared/types/portal'
import { usePublicarProperty } from '@/web/use-queries/hooks/use-properties'
import { PublicarDialog } from '@/web/features/inmuebles/components/publicar-dialog'
import { PROPERTY_TYPE_ICONS } from '@/web/features/inmuebles/lib/soft-form-styles'
import { statusBadgeVariant, statusLabel } from '@/web/features/inmuebles/lib/status-label'
import { fichaProgressCopy, fichaReviewNotices } from '@/web/features/inmuebles/ficha/ficha-progress'

function stat(value: number | null | undefined, suffix = ''): string {
  if (value == null) return '—'
  return `${value}${suffix}`
}

export function FichaPropertyCard({
  property,
  progress,
  canPublish = false,
  className,
}: {
  property: OwnerProperty
  progress: PropertyFichaProgress
  canPublish?: boolean
  className?: string
}) {
  const [publishOpen, setPublishOpen] = useState(false)
  const publicar = usePublicarProperty(property.id)
  const copy = fichaProgressCopy(progress)
  const notices = fichaReviewNotices(progress)
  const place = [property.neighborhood, property.city].filter(Boolean).join(', ')
  const icon = PROPERTY_TYPE_ICONS[property.propertyType] ?? 'home'

  const confirmPublish = async () => {
    try {
      await publicar.mutateAsync()
      toast.success('Listo. Ya está publicado en TuBroki.')
      setPublishOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No pudimos publicar')
    }
  }
  return (
    <section className={cn('space-y-4 rounded-3xl border border-border bg-card p-4 shadow-sm', className)}>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon name={icon} size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Badge variant="secondary" rounded="full">
              {propertyTypeLabel(property.propertyType)}
            </Badge>
            <Badge variant={statusBadgeVariant(property.status)} rounded="full">
              {statusLabel(property.status)}
            </Badge>
          </div>
          <h2 className="truncate text-base font-semibold text-foreground">{property.address}</h2>
          <p className="truncate text-sm text-muted-foreground">{place || 'Sin barrio'}</p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {property.rentalPrice ? formatCurrencyCop(property.rentalPrice) : 'Sin canon'}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-5 gap-1 text-center">
        {[
          ['Hab', stat(property.bedrooms)],
          ['Baños', stat(property.bathrooms)],
          ['Área', property.area == null ? '—' : `${property.area} m²`],
          ['Estac.', stat(property.parkingSpaces)],
          ['Estrato', stat(property.estrato)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-muted px-1 py-2">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
            <dd className="text-xs font-semibold text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-2">
        <AnimatedProgress value={copy.percent} />
        <p className="text-sm text-foreground">{copy.line}</p>
        {copy.missing ? <p className="text-xs text-muted-foreground">{copy.missing}</p> : null}
      </div>
      {notices.length > 0 ? (
        <ul className="space-y-1.5" aria-label="Revisión de tu agente">
          {notices.map((notice) => (
            <li
              key={notice.id}
              className={cn(
                'flex items-start gap-2 rounded-2xl px-3 py-2 text-sm',
                notice.tone === 'warning' && 'bg-warning/10 text-foreground',
                notice.tone === 'info' && 'bg-muted text-foreground',
                notice.tone === 'success' && 'bg-success/10 text-foreground'
              )}
            >
              <Icon
                name={notice.tone === 'warning' ? 'edit_note' : notice.tone === 'info' ? 'hourglass_top' : 'check_circle'}
                size={18}
                className="mt-0.5 shrink-0"
              />
              <span>{notice.text}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {canPublish && property.status === 'pending' ? (
        <div className="pt-1">
          <BrandButton type="button" size="sm" onClick={() => setPublishOpen(true)}>
            Publicar en TuBroki
          </BrandButton>
          <PublicarDialog
            open={publishOpen}
            onOpenChange={setPublishOpen}
            onConfirm={() => void confirmPublish()}
            loading={publicar.isPending}
          />
        </div>
      ) : null}
    </section>
  )
}
