'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Typography } from '@/shared/components/ui/typography'
import { Badge } from '@/shared/components/ui/badge'
import { BrandButton } from '@/shared/components/ui/brand-button'
import type { OwnerProperty } from '@/shared/types/portal'
import { formatCurrencyCop } from '@/shared/lib/utils'
import { propertyTypeLabel } from '@/shared/lib/property-catalog-options'
import { statusBadgeVariant, statusLabel } from '@/web/features/inmuebles/lib/status-label'
import { usePublicarProperty } from '@/web/use-queries/hooks/use-properties'
import { PublicarDialog } from '@/web/features/inmuebles/components/publicar-dialog'

export function ResumenSection({ property }: { property: OwnerProperty }) {
  const [open, setOpen] = useState(false)
  const publicar = usePublicarProperty(property.id)

  const confirm = async () => {
    try {
      await publicar.mutateAsync()
      toast.success('Listo. Ya está publicado en TuBroki.')
      setOpen(false)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos publicar')
    }
  }

  return (
    <div className="space-y-6 rounded-2xl border border-border/80 bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={statusBadgeVariant(property.status)}>{statusLabel(property.status)}</Badge>
        {!property.verified && (
          <Typography variant="caption">TuBroki todavía no lo ha verificado.</Typography>
        )}
      </div>

      <dl className="grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">Dirección</dt>
          <dd className="font-medium">{property.address}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Ciudad</dt>
          <dd className="font-medium">{property.city}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Tipo</dt>
          <dd className="font-medium">{propertyTypeLabel(property.propertyType)}</dd>
        </div>
        {property.rentalPrice != null && property.rentalPrice > 0 && (
          <div>
            <dt className="text-xs text-muted-foreground">Canon</dt>
            <dd className="font-medium">{formatCurrencyCop(property.rentalPrice)}</dd>
          </div>
        )}
      </dl>

      {property.status === 'pending' && (
        <>
          <BrandButton onClick={() => setOpen(true)}>Publicar en TuBroki</BrandButton>
          <PublicarDialog
            open={open}
            onOpenChange={setOpen}
            onConfirm={confirm}
            loading={publicar.isPending}
          />
        </>
      )}
      {property.status === 'active' && (
        <Typography variant="muted">Publicado en TuBroki.</Typography>
      )}
      {property.status === 'rented' && (
        <Typography variant="muted">
          Figura como arrendado. Si algo cambió en los datos, puedes actualizarlos.
        </Typography>
      )}
    </div>
  )
}
