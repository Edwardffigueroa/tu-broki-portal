'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { checkoutErrorMessage, useCheckoutOffer, useLinkServiceProperty } from '@/web/use-queries/hooks/use-checkout'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import {
  canConfirmLinkProperty,
  linkOptionsWithoutOffer,
  resolveInitialLinkProperty,
  resolveLinkOfferId,
} from './link-property-helpers'

/**
 * Link a property to a paid service (open or closed). The owner picks an
 * eligible rental or creates one with the usual wizard and comes back.
 */
export function LinkPropertyDialog({
  open,
  onOpenChange,
  caseId,
  offerId,
  replacing = false,
  returnTo,
  initialPropertyId,
  onLinked,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  caseId: string
  returnTo: string
  /** Offer of the purchase (`OwnerCaseInfo.offerId`); null = not a self-service offer. */
  offerId?: string | null
  replacing?: boolean
  initialPropertyId?: string | null
  onLinked?: (propertyId: string) => void
}) {
  const addParams = new URLSearchParams({ caseId })
  if (replacing) addParams.set('replace', '1')
  if (returnTo) addParams.set('volver', returnTo)
  const addHref = `/mis-inmuebles/nuevo?${addParams.toString()}`
  const linkOfferId = resolveLinkOfferId(offerId)
  const offerQuery = useCheckoutOffer(linkOfferId ?? '', { enabled: linkOfferId !== null })
  const propsQuery = useProperties()
  const withoutOffer = linkOfferId === null
  const { isLoading, isError, refetch } = withoutOffer ? propsQuery : offerQuery
  const link = useLinkServiceProperty()
  const [selected, setSelected] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const properties = withoutOffer
    ? linkOptionsWithoutOffer(propsQuery.data ?? [])
    : (offerQuery.data?.properties ?? [])

  useEffect(() => {
    if (open) void refetch()
  }, [open, refetch])

  const initialMatch = open ? resolveInitialLinkProperty(properties, initialPropertyId) : null
  const currentSelected = selected ?? initialMatch

  async function confirm() {
    if (!canConfirmLinkProperty(properties, currentSelected, link.isPending) || !currentSelected) return
    setError(null)
    try {
      await link.mutateAsync({ caseId, propertyId: currentSelected })
      onLinked?.(currentSelected)
      onOpenChange(false)
    } catch (e) {
      setError(checkoutErrorMessage(e instanceof Error ? e.message : undefined))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Vincula tu inmueble</DialogTitle>
          <DialogDescription>
            Elige el inmueble de este servicio. Puedes cambiarlo durante 48 horas después del pago.
            {withoutOffer ? ' Al vincularlo revisamos que sirva para este servicio.' : null}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Inmuebles">
          {isLoading ? <p className="text-[13px] text-on-surface-variant">Cargando tus inmuebles…</p> : null}
          {isError ? (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-destructive/10 px-4 py-3 text-[13px] text-destructive">
              <span>No pudimos cargar tus inmuebles.</span>
              <button type="button" onClick={() => void refetch()} className="font-semibold underline">
                Reintentar
              </button>
            </div>
          ) : null}
          {!isLoading && !isError && properties.length === 0 ? (
            <p className="rounded-2xl bg-[#f1f3f9] px-4 py-3 text-[13px] text-on-surface-variant">
              Aún no tienes inmuebles de arriendo en TuBroki. Créalo y vuelve aquí.
            </p>
          ) : null}
          {properties.map((p) => (
            <label
              key={p.id}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors',
                currentSelected === p.id ? 'border-primary bg-primary-fixed/40' : 'border-indigo-100',
                !p.eligible && 'cursor-not-allowed opacity-60'
              )}
            >
              <input
                type="radio"
                name="link-property"
                value={p.id}
                checked={currentSelected === p.id}
                disabled={!p.eligible}
                onChange={() => setSelected(p.id)}
                className="h-4 w-4"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-on-surface">{p.label}</span>
                {p.reason ? <span className="block text-[12px] text-on-surface-variant">{p.reason}</span> : null}
              </span>
            </label>
          ))}
          <Link
            href={addHref}
            className="flex min-h-12 items-center gap-2 rounded-2xl border border-dashed border-indigo-200 px-4 py-3 text-[14px] font-semibold text-primary"
          >
            <Icon name="add_home" size={18} />
            Añadir inmueble
          </Link>
        </div>
        {error ? (
          <p role="alert" className="text-[13px] font-medium text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="h-11 rounded-full px-4 text-[14px] font-semibold text-on-surface-variant"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canConfirmLinkProperty(properties, currentSelected, link.isPending)}
            onClick={confirm}
            className="h-11 rounded-full bg-primary px-5 text-[14px] font-semibold text-white disabled:opacity-50"
          >
            {link.isPending ? 'Vinculando…' : 'Vincular inmueble'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
