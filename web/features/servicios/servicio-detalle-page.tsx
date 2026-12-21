'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { useQueries } from '@tanstack/react-query'
import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { cn } from '@/shared/lib/utils'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import {
  fetchOwnerPropertyServices,
  ownerServiceTracksQueryKey,
} from '@/web/use-queries/fetch-owner-service-tracks'
import { waAsesorHref } from './catalog'
import { useMyServices } from '@/web/use-queries/hooks/use-checkout'
import { AgentCard } from '@/web/features/checkout/agent-card'
import { LinkPropertyDialog } from '@/web/features/checkout/link-property-dialog'
import { ServicePropertyCard } from './service-property-card'
import { resolveOwnerTaskAction } from './owner-task-action'
import { PaymentHero } from './payment-track-card'
import type { OwnerProperty } from '@/shared/types/portal'
import { ProtocolProgress } from './protocol-progress'
import { ContractProgressCard, PolicyTenantsList } from './ops19-owner-cards'
import { ApplicantProgressList, StepTaskList } from './ops20-step-details'
import {
  actorLabel,
  childIcon,
  formatCoDate,
  isLiveTrack,
  phaseCaption,
  propertyShortLabel,
  statusTone,
  stepDotClass,
  trackIcon,
  trackProgress,
} from './present'
import type { OwnerServiceChild, OwnerServiceStep, OwnerServiceTask, OwnerServiceTrack } from './types'
import { resolveServicioTrackId, servicioDetailPath, sameTrackId, trackMatchesId } from './track-id'
import { findServicioTrack } from './find-track'
import { safeTeCuidaHref } from '@/web/features/te-cuida/present'
import { TeCuidaDetailLink } from '@/web/features/te-cuida/te-cuida-detail-link'

export function ServicioDetallePage({ trackId: trackIdProp }: { trackId?: string } = {}) {
  const params = useParams<{ trackId?: string; orderId?: string }>()
  const searchParams = useSearchParams()
  const trackId = resolveServicioTrackId(
    trackIdProp ?? (params.orderId ? `order:${params.orderId}` : params.trackId),
  )
  const hintPropertyId = searchParams.get('inmueble')
  const { data: properties, isLoading: loadingProps } = useProperties()
  const items = useMemo(() => properties ?? [], [properties])
  const myServices = useMyServices()
  const caseInfo = myServices.data?.cases.find((c) => sameTrackId(c.trackId, trackId)) ?? null
  // Paid without a property yet (portal checkout "Lo agrego después").
  const unlinkedTrack = myServices.data?.unlinked.find((t) => trackMatchesId(t.id, trackId)) ?? null
  const focusPropertyId = hintPropertyId || caseInfo?.propertyId || null

  const queries = useQueries({
    queries: items
      .filter((p) => !focusPropertyId || p.id === focusPropertyId)
      .map((p) => ({
        queryKey: ownerServiceTracksQueryKey(p.id),
        queryFn: () => fetchOwnerPropertyServices(p),
        enabled: items.length > 0 && !unlinkedTrack,
        staleTime: 30_000,
      })),
  })

  // Back from "Crear un inmueble nuevo" (?vincular=): reopen the link dialog.
  const [linkOpen, setLinkOpen] = useState(() => Boolean(searchParams.get('vincular')))
  const waitingTracks =
    Boolean(focusPropertyId) &&
    !unlinkedTrack &&
    items.length > 0 &&
    queries.some((q) => q.isLoading && !q.data)
  const loading = loadingProps || myServices.isLoading || waitingTracks
  const bundles = queries.flatMap((q) => (q.data ? [q.data] : []))
  // ops-21: also resolves a piece inside a package (e.g. Te Cuida child: /servicios/addon/X).
  const bundleMatch = findServicioTrack(bundles, trackId)
  const linkedProperty =
    items.find((p) => p.id === (hintPropertyId || caseInfo?.propertyId || '')) ?? null
  const match:
    | { track: OwnerServiceTrack; property: OwnerProperty | null; parentTitle: string | null }
    | undefined =
    bundleMatch ??
    (unlinkedTrack ? { track: unlinkedTrack, property: null, parentTitle: null } : undefined)

  const backHref = hintPropertyId
    ? `/servicios?inmueble=${encodeURIComponent(hintPropertyId)}`
    : '/servicios'

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <Skeleton className="h-11 w-11 rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-3xl" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    )
  }

  if (!match) {
    if (caseInfo) {
      return (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 pb-10">
          <div className="flex items-center gap-3">
            <Link
              href={backHref}
              aria-label="Volver a servicios"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-100/80 bg-white text-on-surface shadow-sm"
            >
              <Icon name="arrow_back_ios_new" size={18} />
            </Link>
            <h1 className="truncate text-[17px] font-semibold tracking-tight text-on-surface">
              Detalle del servicio
            </h1>
          </div>
          {caseInfo.agent ? <AgentCard agent={caseInfo.agent} serviceTitle="Tu servicio" /> : null}
          <ServicePropertyCard
            property={linkedProperty}
            caseId={caseInfo.caseId}
            progress={caseInfo.propertyProgress ?? null}
            canChangeProperty={caseInfo.canChangeProperty}
            changePropertyUntil={caseInfo.changePropertyUntil}
            onPickExisting={() => setLinkOpen(true)}
          />
          <p className="text-[14px] text-on-surface-variant">
            El protocolo de este servicio se está armando. Ya puedes completar el inmueble.
          </p>
          <LinkPropertyDialog
            open={linkOpen}
            onOpenChange={setLinkOpen}
            caseId={caseInfo.caseId}
            offerId={caseInfo.offerId}
            returnTo={servicioDetailPath(trackId, hintPropertyId)}
            initialPropertyId={searchParams.get('vincular')}
          />
        </div>
      )
    }
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]">
        <Icon name="search_off" className="text-on-surface-variant" size={32} />
        <h1 className="text-[20px] font-bold text-on-surface">No encontramos ese servicio</h1>
        <p className="text-[14px] text-on-surface-variant">
          Puede que ya no esté vinculado a este inmueble. Vuelve a la lista y elige otro.
        </p>
        <Link
          href={backHref}
          className="mt-2 rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white"
        >
          Volver a servicios
        </Link>
      </div>
    )
  }

  const { track, property, parentTitle } = match
  const label = property ? propertyShortLabel(property) : 'Sin inmueble vinculado'
  const visual = trackIcon(track.kind, track.title)
  const percent = trackProgress(track) ?? 0
  const live = isLiveTrack(track)
  const wa = waAsesorHref(
    property
      ? `Hola, te escribo por el servicio "${track.title}" en ${property.name || property.address}.`
      : `Hola, te escribo por el servicio "${track.title}".`,
  )

  // Unpaid purchase: there is no service to follow yet, only a payment to finish.
  if (track.payment) {
    return (
      <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-5 pb-10">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            aria-label="Volver a servicios"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-100/80 bg-white text-on-surface shadow-sm"
          >
            <Icon name="arrow_back_ios_new" size={18} />
          </Link>
          <h1 className="truncate text-[17px] font-semibold tracking-tight text-on-surface">Tu pago</h1>
        </div>
        <PaymentHero payment={track.payment} label={label} />
      </div>
    )
  }

  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-5 pb-28 lg:pb-8">
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          aria-label="Volver a servicios"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-100/80 bg-white text-on-surface shadow-sm"
        >
          <Icon name="arrow_back_ios_new" size={18} />
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-[17px] font-semibold tracking-tight text-on-surface">
            Detalle del servicio
          </h1>
          {live ? (
            <span className="flex items-center gap-1 text-[10px] font-bold text-primary">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              En tiempo real
            </span>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
              {track.statusLabel}
            </span>
          )}
        </div>
      </div>

      {caseInfo ? <AgentCard agent={caseInfo.agent} serviceTitle={track.title} /> : null}

      <ServicePropertyCard
        property={property}
        caseId={caseInfo?.caseId ?? null}
        progress={caseInfo?.propertyProgress ?? null}
        canChangeProperty={caseInfo?.canChangeProperty}
        changePropertyUntil={caseInfo?.changePropertyUntil}
        returnTo={servicioDetailPath(trackId, hintPropertyId)}
        onPickExisting={() => setLinkOpen(true)}
      />

      <section className="relative overflow-hidden rounded-3xl border border-primary-fixed/40 bg-white p-5 shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={cn(
                'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm',
                visual.tone,
              )}
            >
              <Icon name={visual.icon} size={28} filled />
            </div>
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-primary">
                  {track.kind === 'package' ? 'PAQUETE' : 'SERVICIO'}
                </span>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold',
                    statusTone(track.status, track.attention),
                  )}
                >
                  {track.statusLabel}
                </span>
              </div>
              <h2 className="text-[20px] font-bold tracking-tight text-on-surface">{track.title}</h2>
              <p className="mt-0.5 text-[12px] text-on-surface-variant">{track.payerLabel}</p>
              {parentTitle ? (
                <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-primary-fixed/60 px-3 py-1 text-[12px] font-bold text-primary">
                  <Icon name="inventory_2" size={15} className="shrink-0" />
                  Viene dentro de tu paquete {parentTitle}
                </p>
              ) : null}
            </div>
          </div>
          {track.phase || percent > 0 ? (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-md shadow-primary/25">
              <span className="text-[15px] font-bold">{percent}%</span>
            </div>
          ) : null}
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-indigo-50 bg-[#f1f3f9]/80 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
              Inmueble
            </span>
            <p className="mt-1 truncate text-[15px] font-semibold text-on-surface">{label}</p>
          </div>
          <div className="rounded-2xl border border-indigo-50 bg-[#f1f3f9]/80 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
              Inicio
            </span>
            <p className="mt-1 text-[15px] font-semibold text-on-surface">
              {formatCoDate(track.lastMilestone?.at ?? track.startedAt) ?? '—'}
            </p>
            <p className="mt-0.5 text-[12px] text-on-surface-variant">
              {track.lastMilestone?.label ?? 'Contratado'}
            </p>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-indigo-100/70 bg-[#f1f3f9] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">Progreso del servicio</span>
            {track.phase ? (
              <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-[12px] font-bold text-primary">
                Fase {track.phase.current} de {track.phase.total}
              </span>
            ) : (
              <span className="text-[12px] font-bold text-primary">{track.statusDetail}</span>
            )}
          </div>
          <ProtocolProgress
            current={track.phase?.current ?? 0}
            total={track.phase?.total ?? 0}
            percent={percent}
          />
          {track.phase?.name ? (
            <p className="text-[13px] font-semibold text-on-surface">Ahora: {track.phase.name}</p>
          ) : null}
          <div className="flex items-center justify-between border-t border-dashed border-indigo-200/80 pt-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                Tarifa
              </span>
              <p className="text-[15px] font-bold text-on-surface">{track.payerLabel}</p>
            </div>
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-100 bg-white px-3.5 py-2 text-[12px] font-bold text-on-surface shadow-sm"
            >
              <Icon name="chat" className="text-primary" size={16} />
              Escribir
            </a>
          </div>
        </div>
      </section>

      {track.kind === 'te_cuida' && safeTeCuidaHref(track.teCuida?.detailHref) ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-amber-100 bg-amber-50/60 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-800 shadow-sm">
              <Icon name="receipt_long" size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-on-surface">Tu administración ya está creada</p>
              <p className="text-[12px] text-on-surface-variant">
                Mira tus cuotas, el canon del inquilino, tu contrato y tu póliza.
              </p>
            </div>
          </div>
          <TeCuidaDetailLink link={track.teCuida} />
        </section>
      ) : null}

      {(track.children ?? []).length > 0 ? (
        <section className="rounded-3xl border border-indigo-50 bg-white p-5 shadow-[0_10px_25px_-10px_rgba(0,0,0,0.06)]">
          <h3 className="mb-3 text-[17px] font-bold text-on-surface">Incluido en este paquete</h3>
          <div className="flex flex-col gap-2.5">
            {(track.children ?? []).map((child) => (
              <ChildRow key={child.id} child={child} />
            ))}
          </div>
        </section>
      ) : null}

      {(track.steps ?? []).length > 0 ? (
        <StepsTimeline track={track} />
      ) : (
        <section className="rounded-3xl border border-indigo-50 bg-white p-5 text-[14px] text-on-surface-variant shadow-[0_10px_25px_-10px_rgba(0,0,0,0.06)]">
          {track.statusDetail ?? 'Tu asesor ya está moviendo este servicio. Aquí verás cada paso apenas el playbook quede activo.'}
        </section>
      )}

      {track.contractView ? <ContractProgressCard view={track.contractView} /> : null}

      {(track.currentTasks ?? []).length > 0 ? (
        <TasksBlock
          tasks={track.currentTasks ?? []}
          propertyId={property?.id ?? null}
          agent={caseInfo?.agent ?? null}
          onLinkProperty={caseInfo && !property ? () => setLinkOpen(true) : undefined}
        />
      ) : null}

      <aside className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-surface via-surface/95 to-transparent p-5 pb-safe lg:static lg:bg-none lg:p-0">
        <div className="mx-auto max-w-md space-y-2 rounded-3xl border border-primary-fixed/50 bg-white/95 p-2.5 shadow-[0_16px_40px_-10px_rgba(53,37,205,0.2)] backdrop-blur-xl lg:max-w-none lg:shadow-[0_10px_25px_-10px_rgba(0,0,0,0.06)]">
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-[17px] font-bold text-white shadow-lg shadow-primary/30"
          >
            <Icon name="support_agent" size={22} />
            Hablar con tu asesor
          </a>
        </div>
      </aside>

      {caseInfo ? (
        <LinkPropertyDialog
          open={linkOpen}
          onOpenChange={setLinkOpen}
          caseId={caseInfo.caseId}
          offerId={caseInfo.offerId}
          replacing={Boolean(property)}
          returnTo={servicioDetailPath(trackId, hintPropertyId)}
          initialPropertyId={searchParams.get('vincular')}
        />
      ) : null}
    </div>
  )
}

function ChildRow({ child }: { child: OwnerServiceChild }) {
  const visual = childIcon(child.kind)
  const percent = trackProgress(child)
  const caption = phaseCaption(child)
  const childLive = child.status === 'in_progress' || child.status === 'pending'
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-indigo-50 bg-[#f1f3f9]/70 p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', visual.tone)}>
            <Icon name={visual.icon} size={20} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-on-surface">{child.title}</p>
            <p className="truncate text-[12px] text-on-surface-variant">{child.payerLabel}</p>
          </div>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold',
            statusTone(child.status, child.attention),
          )}
        >
          {childLive && percent != null ? `${percent}%` : child.statusLabel}
        </span>
      </div>
      {child.phase && percent != null ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold text-on-surface-variant">Progreso</span>
            <span className="truncate text-[10px] font-bold text-primary">{caption}</span>
          </div>
          <ProtocolProgress
            current={child.phase.current}
            total={child.phase.total}
            percent={percent}
            compact
          />
          {child.steps.length > 0 ? (
            <ol className="mt-0.5 flex flex-wrap gap-1">
              {child.steps.map((step) => (
                <li
                  key={step.id}
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                    step.status === 'done' && 'bg-primary text-white',
                    step.status === 'current' && 'bg-primary-fixed text-primary',
                    step.status === 'upcoming' && 'bg-white text-on-surface-variant',
                  )}
                >
                  {step.title}
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      ) : child.statusDetail ? (
        <p className="text-[12px] text-on-surface-variant">{child.statusDetail}</p>
      ) : null}
      {child.tenants && child.tenants.length > 0 ? <PolicyTenantsList tenants={child.tenants} /> : null}
      {child.kind === 'te_cuida' ? (
        <TeCuidaDetailLink link={child.teCuida} variant="secondary" className="self-end" />
      ) : null}
    </div>
  )
}

function StepsTimeline({ track }: { track: OwnerServiceTrack }) {
  const groups = groupSteps(track.steps)
  const caption = phaseCaption(track)
  const lastDoneId = [...track.steps].reverse().find((step) => step.status === 'done')?.id ?? null

  return (
    <section className="rounded-3xl border border-indigo-50 bg-white p-5 shadow-[0_10px_25px_-10px_rgba(0,0,0,0.06)]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isLiveTrack(track) ? (
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-secondary" />
            </span>
          ) : (
            <Icon name="checklist" className="text-primary" size={20} />
          )}
          <h3 className="text-[17px] font-bold text-on-surface">Pasos del servicio</h3>
        </div>
        {caption ? (
          <span className="rounded-full bg-[#e6e8ee] px-3 py-1 text-[10px] font-semibold text-on-surface-variant">
            {caption}
          </span>
        ) : null}
      </div>

      <div className="relative space-y-4 before:absolute before:top-4 before:bottom-4 before:left-4 before:w-0.5 before:bg-gradient-to-b before:from-primary before:via-secondary before:to-[#e0e2e8]">
        {groups.map((group) => (
          <div key={group.title} className="relative pl-9">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
              {group.title}
            </p>
            <div className="space-y-2">
              {group.steps.map((step) => {
                const currentStep = step.status === 'current'
                return (
                  <div key={step.id} className="relative">
                    <div
                      className={cn(
                        'absolute -left-[26px] top-3 flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4',
                        step.status === 'done'
                          ? 'bg-primary text-white ring-primary-fixed'
                          : currentStep
                            ? 'bg-primary-container text-white ring-primary-fixed'
                            : 'bg-[#e6e8ee] text-on-surface-variant ring-white',
                      )}
                    >
                      <Icon
                        name={
                          step.status === 'done' ? 'check' : currentStep ? 'progress_activity' : 'radio_button_unchecked'
                        }
                        size={10}
                      />
                    </div>
                    <div
                      className={cn(
                        'rounded-2xl border p-3',
                        currentStep
                          ? 'border-primary/30 bg-gradient-to-br from-primary-fixed/50 via-white to-[#f1f3f9] shadow-md'
                          : 'border-indigo-50 bg-[#f1f3f9] shadow-sm',
                        step.status === 'upcoming' && 'opacity-70',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4
                          className={cn(
                            'text-[14px] font-bold',
                            currentStep ? 'text-primary' : 'text-on-surface',
                          )}
                        >
                          {step.title}
                        </h4>
                        {currentStep ? (
                          <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                            En curso
                          </span>
                        ) : step.status === 'done' ? (
                          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            Finalizado
                          </span>
                        ) : null}
                      </div>
                      {step.note ? (
                        <p className="mt-1 text-[12px] text-on-surface-variant">{step.note}</p>
                      ) : currentStep && track.currentServiceTitle ? (
                        <p className="mt-1 text-[12px] text-on-surface-variant">
                          Estamos en {track.currentServiceTitle.toLowerCase()}.
                        </p>
                      ) : null}
                      {step.applicants ? <ApplicantProgressList summary={step.applicants} /> : null}
                      {step.tasks?.length ? (
                        <StepTaskList
                          tasks={step.tasks}
                          current={currentStep && (track.currentTasks ?? []).length > 0}
                          defaultOpen={step.id === lastDoneId}
                        />
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function TasksBlock({
  tasks,
  propertyId,
  agent,
  onLinkProperty,
}: {
  tasks: OwnerServiceTask[]
  propertyId: string | null
  agent?: { name: string; whatsapp: string | null } | null
  onLinkProperty?: () => void
}) {
  const done = tasks.filter((task) => task.status === 'done').length
  return (
    <section id="que-esta-pasando" className="scroll-mt-24 rounded-3xl border border-indigo-50 bg-white p-5 shadow-[0_10px_25px_-10px_rgba(0,0,0,0.06)]">
      <div className="mb-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="checklist" className="text-primary" size={20} />
          <h3 className="text-[17px] font-bold text-on-surface">Qué está pasando ahora</h3>
        </div>
        <span className="rounded-full bg-primary-fixed px-3 py-1 text-[12px] font-bold text-primary">
          {done} de {tasks.length}
        </span>
      </div>
      <div className="grid gap-2.5">
        {tasks.map((task) => {
          const action = resolveOwnerTaskAction(task, propertyId, agent)
          return (
            <div
              key={task.id}
              className={cn(
                'flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3',
                task.status === 'current'
                  ? 'border-primary/30 bg-primary-fixed/40'
                  : 'border-indigo-50 bg-[#f1f3f9]',
                task.status === 'upcoming' && 'opacity-60',
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-xl',
                    stepDotClass(task.status),
                  )}
                >
                  <Icon
                    name={
                      task.status === 'done'
                        ? 'check'
                        : task.status === 'current'
                          ? 'progress_activity'
                          : 'radio_button_unchecked'
                    }
                    size={16}
                  />
                </span>
                <div className="min-w-0">
                  <p
                    className={cn(
                      'truncate text-[14px] font-medium',
                      task.status === 'current' ? 'font-bold text-primary' : 'text-on-surface',
                    )}
                  >
                    {task.label}
                  </p>
                  <p className="text-[10px] font-semibold text-on-surface-variant">{actorLabel(task.actor)}</p>
                </div>
              </div>
              {action?.kind === 'link_property' && onLinkProperty ? (
                <button
                  type="button"
                  onClick={onLinkProperty}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-[12px] font-semibold text-white"
                >
                  {action.label}
                  <Icon name="arrow_forward" size={14} />
                </button>
              ) : action?.kind === 'link' && action.external ? (
                <a
                  href={action.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-[12px] font-semibold text-white"
                >
                  {action.label}
                  <Icon name="open_in_new" size={14} />
                </a>
              ) : action?.kind === 'link' ? (
                <Link
                  href={action.href}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-[12px] font-semibold text-white"
                >
                  {action.label}
                  <Icon name="arrow_forward" size={14} />
                </Link>
              ) : task.status === 'current' ? (
                <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                  En ejecución
                </span>
              ) : (
                <span className="shrink-0 text-[10px] font-bold text-on-surface-variant">
                  {task.status === 'done' ? 'Listo' : 'Pendiente'}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function groupSteps(steps: OwnerServiceStep[]) {
  const groups: Array<{ title: string; steps: OwnerServiceStep[] }> = []
  for (const step of steps) {
    const last = groups[groups.length - 1]
    if (last && last.title === step.serviceTitle) last.steps.push(step)
    else groups.push({ title: step.serviceTitle, steps: [step] })
  }
  return groups
}
