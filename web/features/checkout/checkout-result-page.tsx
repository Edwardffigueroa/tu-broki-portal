'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Icon } from '@/shared/components/ui/icon'
import { waAsesorHref } from '@/web/features/servicios/catalog'
import {
  checkoutErrorMessage,
  resolveCheckoutRedirect,
  useCheckoutStatus,
  useRetryCheckout,
} from '@/web/use-queries/hooks/use-checkout'
import { AgentCard } from './agent-card'
import { clearCheckoutDraft } from './checkout-page'
import { formatCop } from './format'
import { LinkPropertyDialog } from './link-property-dialog'

const OFFER_ID = 'gestion-completa'
const SERVICE_TITLE = 'Gestión completa'

/**
 * Back from Wompi (portal-contratacion-autogestionada). The query string is
 * never trusted: the state comes from the core, which reconciles with Wompi.
 */
export function CheckoutResultPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orden')
  const wompiId = searchParams.get('id')
  const [startedAt] = useState(() => Date.now())
  const { data, isLoading, isError, refetch } = useCheckoutStatus(orderId, wompiId, startedAt)
  const retry = useRetryCheckout(orderId ?? '')
  const [retryError, setRetryError] = useState<string | null>(null)
  const [linkOpenState, setLinkOpen] = useState(false)
  const [autoLinkDismissed, setAutoLinkDismissed] = useState(false)
  // First seconds: keep the "confirmando" screen while Wompi settles.
  const [settling, setSettling] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setSettling(false), 8000)
    return () => window.clearTimeout(timer)
  }, [])
  const [linked, setLinked] = useState(false)

  useEffect(() => {
    if (data?.status === 'approved') clearCheckoutDraft(OFFER_ID)
  }, [data?.status])

  // Back from "Crear un inmueble nuevo" (?vincular=): open the link dialog again.
  const autoOpenLink =
    Boolean(searchParams.get('vincular')) &&
    !autoLinkDismissed &&
    data?.status === 'approved' &&
    !data.propertyLinked &&
    Boolean(data.caseId)
  const linkOpen = linkOpenState || autoOpenLink
  const onLinkOpenChange = (open: boolean) => {
    setLinkOpen(open)
    if (!open) setAutoLinkDismissed(true)
  }

  if (!orderId) {
    return (
      <Card>
        <Icon name="search_off" className="text-on-surface-variant" size={32} />
        <h1 className="text-[20px] font-bold text-on-surface">No encontramos tu pago</h1>
        <Link href="/servicios" className="rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white">
          Ir a mis servicios
        </Link>
      </Card>
    )
  }

  if (isLoading || (data?.status === 'pending' && settling)) {
    return (
      <Card>
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" aria-hidden />
        <h1 className="text-[20px] font-bold text-on-surface" aria-live="polite">
          Estamos confirmando tu pago
        </h1>
        <p className="text-[14px] text-on-surface-variant">Esto toma unos segundos. No cierres esta pantalla.</p>
      </Card>
    )
  }

  if (isError || !data) {
    return (
      <Card>
        <Icon name="error" className="text-on-surface-variant" size={32} />
        <h1 className="text-[20px] font-bold text-on-surface">No pudimos consultar tu pago</h1>
        <button type="button" onClick={() => refetch()} className="rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white">
          Reintentar
        </button>
      </Card>
    )
  }

  async function onRetry() {
    setRetryError(null)
    try {
      const res = await retry.mutateAsync()
      window.location.assign(resolveCheckoutRedirect(res.checkoutUrl, res.orderId))
    } catch (e) {
      setRetryError(checkoutErrorMessage(e instanceof Error ? e.message : undefined))
      // The payment may have been confirmed meanwhile: show its real state.
      void refetch()
    }
  }

  if (data.status === 'declined') {
    return (
      <Card>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Icon name="credit_card_off" size={28} />
        </span>
        <h1 className="text-[20px] font-bold text-on-surface">No se aprobó el pago</h1>
        <p className="text-[14px] text-on-surface-variant">
          No se hizo ningún cobro. Puedes intentarlo otra vez o pedirle ayuda a un asesor.
        </p>
        {retryError ? <p role="alert" className="text-[13px] text-red-600">{retryError}</p> : null}
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            disabled={retry.isPending}
            className="h-11 rounded-full bg-primary px-5 text-[14px] font-semibold text-white disabled:opacity-60"
          >
            {retry.isPending ? 'Abriendo el pago…' : 'Reintentar el pago'}
          </button>
          <a
            href={waAsesorHref(`Hola, mi pago de ${SERVICE_TITLE} no se aprobó y necesito ayuda.`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center rounded-full border border-indigo-100 px-5 text-[14px] font-semibold text-primary"
          >
            Hablar con un asesor
          </a>
        </div>
        <p className="text-[12px] text-on-surface-variant">
          Puedes retomar este pago cuando quieras desde Mis servicios.
        </p>
        <Link href="/servicios" className="text-[13px] font-semibold text-primary underline underline-offset-2">
          Ver mis servicios
        </Link>
      </Card>
    )
  }

  if (data.status === 'refunded') {
    return (
      <Card>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-700">
          <Icon name="payments" size={28} />
        </span>
        <h1 className="text-[20px] font-bold text-on-surface">Te devolvimos el pago</h1>
        <p className="text-[14px] text-on-surface-variant">
          Esta orden fue reembolsada. Si quieres contratar {SERVICE_TITLE}, puedes iniciar un pago nuevo o escribirnos.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            href={`/contratar/${OFFER_ID}`}
            className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-[14px] font-semibold text-white"
          >
            Volver a contratar
          </Link>
          <a
            href={waAsesorHref(`Hola, mi pago de ${SERVICE_TITLE} aparece reembolsado y tengo una duda.`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center rounded-full border border-indigo-100 px-5 text-[14px] font-semibold text-primary"
          >
            Hablar con un asesor
          </a>
        </div>
      </Card>
    )
  }

  if (data.status === 'pending') {
    return (
      <Card>
        <Icon name="hourglass_top" className="text-amber-600" size={32} />
        <h1 className="text-[20px] font-bold text-on-surface">Tu pago sigue en proceso</h1>
        <p className="text-[14px] text-on-surface-variant">
          Te avisamos por correo apenas se confirme. Si ya pagaste, no tienes que hacer nada más.
        </p>
        {retryError ? <p role="alert" className="text-[13px] text-red-600">{retryError}</p> : null}
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => refetch()} className="h-11 rounded-full border border-indigo-100 px-5 text-[14px] font-semibold text-primary">
            Volver a consultar
          </button>
          <button type="button" onClick={onRetry} disabled={retry.isPending} className="h-11 rounded-full bg-primary px-5 text-[14px] font-semibold text-white disabled:opacity-60">
            Ir a pagar
          </button>
        </div>
        <Link href="/servicios" className="text-[13px] font-semibold text-primary underline underline-offset-2">
          Ver mis servicios
        </Link>
      </Card>
    )
  }

  const needsProperty = !data.propertyLinked && !linked
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <section className="flex flex-col items-center gap-3 rounded-3xl bg-white p-6 text-center shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <Icon name="check_circle" size={32} filled />
        </span>
        <h1 className="text-[22px] font-bold text-on-surface">Tu servicio arrancó</h1>
        <p className="text-[14px] text-on-surface-variant">
          Pagaste {formatCop(data.priceCop)} por {SERVICE_TITLE}. Te mandamos el recibo por correo.
        </p>
      </section>

      <AgentCard agent={data.agent} serviceTitle={SERVICE_TITLE} />

      <section className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-[16px] font-bold text-on-surface">Lo que sigue</h2>
        {needsProperty ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary-fixed/30 p-4">
            <div className="flex items-start gap-3">
              <Icon name="home_work" className="mt-0.5 text-primary" size={22} />
              <div>
                <p className="text-[14px] font-semibold text-on-surface">Vincula tu inmueble</p>
                <p className="text-[13px] text-on-surface-variant">
                  Con el inmueble arrancamos con fotos, datos y horarios de visita.
                </p>
              </div>
            </div>
            {data.caseId ? (
              <button
                type="button"
                onClick={() => setLinkOpen(true)}
                className="h-11 rounded-full bg-primary px-5 text-[14px] font-semibold text-white"
              >
                Vincular inmueble
              </button>
            ) : (
              <p className="text-[12px] text-on-surface-variant">
                En unos segundos podrás vincularlo desde Mis servicios.
              </p>
            )}
          </div>
        ) : null}
        <div className="flex items-start gap-3">
          <Icon name="videocam" className="mt-0.5 text-primary" size={22} />
          <div>
            <p className="text-[14px] font-semibold text-on-surface">Videollamada de inicio</p>
            <p className="text-[13px] text-on-surface-variant">
              Tu agente te escribe por WhatsApp en menos de 4 horas hábiles para agendarla.
            </p>
          </div>
        </div>
        <Link
          href="/servicios"
          className="inline-flex h-11 items-center justify-center rounded-full border border-indigo-100 px-5 text-[14px] font-semibold text-primary"
        >
          Ver el avance en Mis servicios
        </Link>
      </section>

      {data.caseId ? (
        <LinkPropertyDialog
          open={linkOpen}
          onOpenChange={onLinkOpenChange}
          caseId={data.caseId}
          offerId={OFFER_ID}
          returnTo={`/contratar/resultado?orden=${encodeURIComponent(data.orderId)}`}
          initialPropertyId={searchParams.get('vincular')}
          onLinked={() => setLinked(true)}
        />
      ) : null}
    </div>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]">
      {children}
    </div>
  )
}
