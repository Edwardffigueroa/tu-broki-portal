'use client'

import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { formatCop } from '@/web/features/checkout/format'
import type { OwnerServiceTrack } from '@/web/features/servicios/types'
import { fetchTeCuidaSignLink } from '@/web/use-queries/fetch-te-cuida-sign-link'
import { queryKeys } from '@/web/use-queries/query-keys'
import { formatFriendlyDate, safePayHref } from '../present'
import type { OwnerTeCuidaOnboarding } from '../types'
import { PayButton, SectionCard } from './ui'

const STEP_LABEL = { done: 'Listo', current: 'En curso', upcoming: 'Pendiente' } as const

type Step = { id: string; key?: string; title: string; status: 'done' | 'current' | 'upcoming'; note: string | null }

function stepsFrom(onboarding: OwnerTeCuidaOnboarding | undefined, track: OwnerServiceTrack | null): Step[] {
  if (onboarding && Array.isArray(onboarding.steps) && onboarding.steps.length > 0) {
    return onboarding.steps.map((step) => ({ id: step.key, key: step.key, title: step.title, status: step.status, note: step.note }))
  }
  return (track?.steps ?? []).map((step) => ({ id: step.id, title: step.title, status: step.status, note: step.note }))
}

/** ops-23: «Firmar ahora» asks the core for a fresh link and opens the signing page. */
export function SignNowButton({
  propertyId,
  adminId,
  className,
}: {
  propertyId: string
  adminId: string
  className?: string
}) {
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Coming back with «Atrás», the browser may restore this page as it was left: button busy and
  // data from before signing.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      setBusy(false)
      void queryClient.invalidateQueries({ queryKey: queryKeys.teCuidaDetail(propertyId, adminId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.ownerTracks(propertyId) })
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [queryClient, propertyId, adminId])

  const open = async () => {
    setBusy(true)
    setError(null)
    const result = await fetchTeCuidaSignLink(propertyId, adminId)
    if (result.kind === 'url') {
      window.location.assign(result.url)
      return
    }
    setBusy(false)
    if (result.kind === 'signed') {
      void queryClient.invalidateQueries({ queryKey: queryKeys.teCuidaDetail(propertyId, adminId) })
      return
    }
    setError(result.message)
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <button
        type="button"
        onClick={open}
        disabled={busy}
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-primary px-4 py-2 text-[13px] font-bold text-white shadow-md shadow-primary/25 transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
      >
        <Icon name="draw" size={17} />
        {busy ? 'Abriendo…' : 'Firmar ahora'}
      </button>
      {error ? (
        <p role="alert" className="text-[12px] text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Paso a paso of the activation: Decisión → Póliza y contrato → Primera cuota → Autorización
 * firmada → Administración activa. Since ops-23 you pay and sign right here (no need to wait
 * for your asesor); with both done the service activates on its own.
 */
export function ActivationSteps({
  track,
  parentTitle,
  loading,
  onboarding,
  propertyId,
  adminId,
}: {
  track: OwnerServiceTrack | null
  parentTitle: string | null
  loading: boolean
  onboarding?: OwnerTeCuidaOnboarding
  propertyId?: string | null
  adminId?: string | null
}) {
  if (loading && !onboarding) return null
  const steps = stepsFrom(onboarding, track)
  if (steps.length === 0) return null
  const allDone = steps.every((step) => step.status === 'done')
  const payHref = safePayHref(onboarding?.firstFee?.payHref)
  const canSign = Boolean(onboarding?.authorization.canSign && propertyId && adminId)

  const list = (
    <ol className="flex flex-col gap-2">
      {steps.map((step, index) => (
        <li
          key={step.id}
          aria-current={step.status === 'current' ? 'step' : undefined}
          className={cn(
            'flex items-start gap-3 rounded-2xl border p-3',
            step.status === 'current' ? 'border-primary/30 bg-primary-fixed/40' : 'border-indigo-50 bg-[#f1f3f9]',
            step.status === 'upcoming' && 'opacity-75',
          )}
        >
          <span
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-[12px] font-bold',
              step.status === 'done' && 'bg-primary text-white',
              step.status === 'current' && 'bg-primary-container text-white',
              step.status === 'upcoming' && 'bg-[#e6e8ee] text-on-surface-variant',
            )}
          >
            {step.status === 'done' ? <Icon name="check" size={16} /> : index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className={cn('text-[14px] font-bold', step.status === 'current' ? 'text-primary' : 'text-on-surface')}>
                {step.title}
              </p>
              <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                {STEP_LABEL[step.status]}
              </span>
            </div>
            {step.note ? <p className="mt-0.5 text-[12px] text-on-surface-variant">{step.note}</p> : null}

            {step.key === 'first_fee' && step.status === 'current' && onboarding?.firstFee ? (
              <div className="mt-2 flex flex-col gap-1.5">
                <p className="text-[12px] text-on-surface-variant">
                  {formatCop(onboarding.firstFee.amountCop)} · vence {formatFriendlyDate(onboarding.firstFee.dueDate)}
                </p>
                {payHref ? (
                  <PayButton href={payHref} label={`Pagar ${formatCop(onboarding.firstFee.amountCop)}`} className="self-start" />
                ) : (
                  <p className="text-[12px] text-on-surface-variant">Tu link de pago está en camino. Si lo necesitas ya, escríbele a tu asesor.</p>
                )}
              </div>
            ) : null}

            {step.key === 'authorization' && step.status === 'current' && canSign ? (
              <div className="mt-2 flex flex-col gap-1.5">
                <SignNowButton propertyId={propertyId as string} adminId={adminId as string} />
                <a href="#autorizacion" className="text-[12px] font-semibold text-primary hover:underline">
                  Lee la autorización y las condiciones antes de firmar
                </a>
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  )
  return (
    <SectionCard
      id="activacion"
      icon="checklist"
      title="Paso a paso de la activación"
      aside={
        parentTitle ? (
          <span className="hidden truncate rounded-full bg-primary-fixed/60 px-2.5 py-1 text-[10px] font-bold text-primary sm:inline">
            Dentro de {parentTitle}
          </span>
        ) : null
      }
    >
      {allDone ? (
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-2xl bg-emerald-50 p-3 text-[13px] font-semibold text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <span className="flex items-center gap-2">
              <Icon name="task_alt" size={18} />
              Activación completa: {steps.length} de {steps.length} pasos
            </span>
            <Icon name="expand_more" size={18} className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-2.5">{list}</div>
        </details>
      ) : (
        list
      )}
    </SectionCard>
  )
}

const AUTH_STATUS_TEXT: Record<OwnerTeCuidaOnboarding['authorization']['status'], string> = {
  pending: 'Aún no la has firmado.',
  sent: 'Te la enviamos por correo. Falta tu firma.',
  in_review: 'Recibimos tus comentarios. Te escribimos pronto.',
  signed: 'Firmada.',
  not_required: 'No necesitas firmarla.',
}

/** ops-23: the authorization and the service terms, readable before and after signing. */
export function AuthorizationSection({
  onboarding,
  propertyId,
  adminId,
}: {
  onboarding?: OwnerTeCuidaOnboarding
  propertyId: string
  adminId: string
}) {
  if (!onboarding?.terms || !Array.isArray(onboarding.terms.sections)) return null
  const { authorization, terms } = onboarding
  const signedAt = authorization.status === 'signed' ? formatFriendlyDate(authorization.signedAt) : null
  return (
    <SectionCard id="autorizacion" icon="gavel" title="Autorización y condiciones">
      <div className="flex flex-col gap-3">
        <div
          className={cn(
            'flex items-start gap-3 rounded-2xl p-3 text-[13px]',
            authorization.status === 'signed' ? 'bg-emerald-50 text-emerald-800' : 'bg-primary-fixed/40 text-on-surface',
          )}
        >
          <Icon name={authorization.status === 'signed' ? 'verified' : 'draw'} size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">{terms.title}</p>
            <p className="mt-0.5">
              {AUTH_STATUS_TEXT[authorization.status]}
              {signedAt ? ` · ${signedAt}` : ''}
            </p>
          </div>
        </div>
        {authorization.canSign ? <SignNowButton propertyId={propertyId} adminId={adminId} /> : null}
        <details className="group rounded-2xl border border-indigo-50">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3 text-[13px] font-semibold text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Leer las condiciones del servicio (versión {terms.version})
            <Icon name="expand_more" size={18} className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="flex flex-col gap-3 px-3 pb-3 text-[13px] leading-relaxed text-on-surface-variant">
            {terms.sections.map((section) => (
              <div key={section.title}>
                <h3 className="mb-1 text-[13px] font-bold text-on-surface">{section.title}</h3>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="mb-1.5">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </details>
      </div>
    </SectionCard>
  )
}
