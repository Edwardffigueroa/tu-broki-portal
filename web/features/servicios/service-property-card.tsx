'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { AnimatedProgress } from '@/shared/motion/animated-progress'
import type { OwnerProperty, PropertyFichaProgress } from '@/shared/types/portal'
import { checkoutErrorMessage, useLinkServiceProperty } from '@/web/use-queries/hooks/use-checkout'
import { fallbackFichaProgress, fichaProgressCopy } from '@/web/features/inmuebles/ficha/ficha-progress'
import { changeWindowCopy, propertyChangeVisibility } from './property-change-actions'

export function ServicePropertyCard({
  property,
  caseId,
  progress,
  canChangeProperty,
  changePropertyUntil,
  returnTo,
  onPickExisting,
}: {
  property: OwnerProperty | null
  caseId: string | null
  progress: PropertyFichaProgress | null
  canChangeProperty?: boolean
  changePropertyUntil?: string | null
  returnTo?: string
  onPickExisting: () => void
}) {
  const link = useLinkServiceProperty()
  const [confirmUnlink, setConfirmUnlink] = useState(false)
  const visibility = propertyChangeVisibility(canChangeProperty)
  const windowCopy = changeWindowCopy(canChangeProperty, changePropertyUntil)
  const shown = progress ?? (property ? fallbackFichaProgress(property) : null)
  const copy = fichaProgressCopy(shown)
  const addParams = new URLSearchParams()
  if (caseId) addParams.set('caseId', caseId)
  if (returnTo) addParams.set('volver', returnTo)
  const addHref = addParams.toString() ? `/mis-inmuebles/nuevo?${addParams.toString()}` : '/mis-inmuebles/nuevo'

  async function unlink() {
    if (!caseId) return
    try {
      await link.mutateAsync({ caseId, propertyId: null })
      toast.success('Desvinculamos el inmueble. Puedes añadir otro.')
      setConfirmUnlink(false)
    } catch (error) {
      toast.error(checkoutErrorMessage(error instanceof Error ? error.message : undefined))
    }
  }

  return (
    <section className="space-y-3 rounded-3xl border border-border bg-card p-5 shadow-sm">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Inmueble</p>
      {property ? (
        <>
          <p className="truncate text-base font-semibold text-foreground">{property.name || property.address}</p>
          <AnimatedProgress value={copy.percent} />
          <p className="text-sm text-foreground">{copy.line}</p>
          {copy.missing ? <p className="text-xs text-muted-foreground">{copy.missing}</p> : null}
          <Link href={`/mis-inmuebles/${property.id}`} className="inline-flex text-sm font-semibold text-primary">
            Ver inmueble
          </Link>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Aún no hay inmueble en este servicio. Añádelo y lo dejamos vinculado.
        </p>
      )}
      {windowCopy ? <p className="text-xs text-muted-foreground">{windowCopy}</p> : null}
      <div className="flex flex-wrap gap-2">
        {!property ? (
          <Link
            href={addHref}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Añadir inmueble
          </Link>
        ) : null}
        {caseId && visibility === 'open' && property ? (
          <BrandButton type="button" variant="outline" onClick={onPickExisting}>
            Cambiar
          </BrandButton>
        ) : null}
        {caseId && !property ? (
          <BrandButton type="button" variant="ghost" onClick={onPickExisting}>
            Elegir uno que ya tienes
          </BrandButton>
        ) : null}
        {caseId && visibility === 'open' && property && !confirmUnlink ? (
          <BrandButton type="button" variant="ghost" onClick={() => setConfirmUnlink(true)}>
            Desvincular
          </BrandButton>
        ) : null}
        {confirmUnlink && visibility === 'open' ? (
          <BrandButton type="button" variant="outline" loading={link.isPending} onClick={() => void unlink()}>
            Confirmar desvincular
          </BrandButton>
        ) : null}
      </div>
    </section>
  )
}
