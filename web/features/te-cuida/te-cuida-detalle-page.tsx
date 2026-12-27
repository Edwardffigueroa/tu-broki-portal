'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useQueries } from '@tanstack/react-query'
import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { isPortalId } from '@/shared/lib/portal-id'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import { useTeCuidaDetail } from '@/web/use-queries/hooks/use-te-cuida-detail'
import {
  fetchOwnerPropertyServices,
  ownerServiceTracksQueryKey,
} from '@/web/use-queries/fetch-owner-service-tracks'
import { waAsesorHref } from '@/web/features/servicios/catalog'
import { findTeCuidaTrack } from '@/web/features/servicios/find-track'
import { TeCuidaAlertBanner, TeCuidaHero, TeCuidaSummary } from './sections/hero'
import { ActivationSteps, AuthorizationSection } from './sections/activation'
import { FeesSection } from './sections/fees'
import { RentSection } from './sections/rent'
import { ContractSection, PolicySection } from './sections/contract-policy'
import { IncidentsSection, MilestonesSection, TimelineSection } from './sections/activity'

/** ops-21 (D10): `/servicios/te-cuida/[adminId]?inmueble=:propertyId`, read-only owner view. */
export function TeCuidaDetallePage({ adminId }: { adminId: string }) {
  const searchParams = useSearchParams()
  const rawHint = searchParams.get('inmueble')
  const hintPropertyId = isPortalId(rawHint) ? rawHint : null
  const validAdmin = isPortalId(adminId)

  const { data: properties, isLoading: loadingProps, isError: propsError, refetch: refetchProps } = useProperties()
  const items = useMemo(() => properties ?? [], [properties])
  // Same cache as /servicios. With ?inmueble= only that property; without it, all of them,
  // to find which property owns this administration (old links, notifications).
  const scoped = items.filter((p) => !hintPropertyId || p.id === hintPropertyId)
  const trackQueries = useQueries({
    queries: scoped.map((p) => ({
      queryKey: ownerServiceTracksQueryKey(p.id),
      queryFn: () => fetchOwnerPropertyServices(p),
      enabled: validAdmin,
      staleTime: 30_000,
    })),
  })
  const bundles = trackQueries.flatMap((q) => (q.data ? [q.data] : []))
  const found = validAdmin ? findTeCuidaTrack(bundles, adminId) : null
  const tracksLoading = trackQueries.some((q) => q.isLoading && !q.data)

  const propertyId = hintPropertyId ?? found?.property.id ?? null
  const resolving = !hintPropertyId && validAdmin && (loadingProps || tracksLoading)
  const detail = useTeCuidaDetail(validAdmin ? propertyId : null, validAdmin ? adminId : null)

  const backHref = propertyId ? `/servicios?inmueble=${encodeURIComponent(propertyId)}` : '/servicios'

  if (!validAdmin) return <NotFound backHref={backHref} />
  if (resolving || (propertyId && detail.isLoading)) return <DetailSkeleton backHref={backHref} />
  if (!propertyId) {
    if (propsError) {
      return <ErrorState backHref={backHref} message="No pudimos cargar tus inmuebles." onRetry={() => void refetchProps()} />
    }
    return <NotFound backHref={backHref} />
  }
  if (detail.isError) {
    return (
      <ErrorState
        backHref={backHref}
        message={detail.error instanceof Error ? detail.error.message : 'No pudimos cargar tu administración.'}
        onRetry={() => void detail.refetch()}
        retrying={detail.isFetching}
      />
    )
  }
  const data = detail.data
  if (!data) return <NotFound backHref={backHref} />

  const wa = waAsesorHref(`Hola, tengo una pregunta sobre mi TuBroki Te Cuida ${data.administration.code}.`)

  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-5 pb-28 lg:pb-8">
      <Header backHref={backHref} subtitle={data.administration.statusLabel} />
      <TeCuidaHero detail={data} />
      <TeCuidaAlertBanner detail={data} />
      <TeCuidaSummary detail={data} />
      <ActivationSteps
        track={found?.track ?? null}
        parentTitle={found?.parentTitle ?? null}
        loading={tracksLoading}
        onboarding={data.onboarding}
        propertyId={propertyId}
        adminId={adminId}
      />
      <FeesSection fees={data.fees} />
      <RentSection rent={data.rent} tenantShortName={data.contract.tenantShortName} />
      <AuthorizationSection onboarding={data.onboarding} propertyId={propertyId} adminId={adminId} />
      <ContractSection contract={data.contract} />
      <PolicySection policy={data.policy} />
      <MilestonesSection milestones={data.milestones} />
      <IncidentsSection incidents={data.incidents} />
      <TimelineSection timeline={data.timeline} />

      <aside className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-surface via-surface/95 to-transparent p-5 pb-safe lg:static lg:bg-none lg:p-0">
        <div className="mx-auto max-w-md rounded-3xl border border-primary-fixed/50 bg-white/95 p-2.5 shadow-[0_16px_40px_-10px_rgba(53,37,205,0.2)] backdrop-blur-xl lg:max-w-none lg:shadow-[0_10px_25px_-10px_rgba(0,0,0,0.06)]">
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-[17px] font-bold text-white shadow-lg shadow-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Icon name="support_agent" size={22} />
            Hablar con tu asesor
          </a>
        </div>
      </aside>
    </div>
  )
}

function Header({ backHref, subtitle }: { backHref: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <Link
        href={backHref}
        aria-label="Volver a servicios"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-indigo-100/80 bg-white text-on-surface shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Icon name="arrow_back_ios_new" size={18} />
      </Link>
      <div className="min-w-0">
        <h1 className="truncate text-[17px] font-semibold tracking-tight text-on-surface">Tu administración</h1>
        {subtitle ? (
          <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">{subtitle}</span>
        ) : null}
      </div>
    </div>
  )
}

function DetailSkeleton({ backHref }: { backHref: string }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4" aria-busy="true" aria-live="polite">
      <Header backHref={backHref} />
      <span className="sr-only">Cargando tu administración…</span>
      <Skeleton className="h-52 w-full rounded-3xl" />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-48 w-full rounded-3xl" />
      <Skeleton className="h-48 w-full rounded-3xl" />
    </div>
  )
}

function NotFound({ backHref }: { backHref: string }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]">
      <Icon name="search_off" className="text-on-surface-variant" size={32} />
      <h1 className="text-[20px] font-bold text-on-surface">No encontramos esta administración</h1>
      <p className="text-[14px] text-on-surface-variant">
        Puede que el link sea de otro inmueble o que la administración ya no esté a tu nombre. Revisa tus servicios o
        escríbele a tu asesor.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Link href={backHref} className="rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white">
          Volver a servicios
        </Link>
        <a
          href={waAsesorHref('Hola, no encuentro mi TuBroki Te Cuida en el portal.')}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-indigo-100 bg-white px-4 py-2 text-[13px] font-semibold text-primary"
        >
          Hablar con tu asesor
        </a>
      </div>
    </div>
  )
}

function ErrorState({
  backHref,
  message,
  onRetry,
  retrying,
}: {
  backHref: string
  message: string
  onRetry: () => void
  retrying?: boolean
}) {
  return (
    <div
      role="alert"
      className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]"
    >
      <Icon name="cloud_off" className="text-on-surface-variant" size={32} />
      <h1 className="text-[20px] font-bold text-on-surface">Algo falló al cargar</h1>
      <p className="text-[14px] text-on-surface-variant">{message}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
        >
          <Icon name="refresh" size={16} />
          {retrying ? 'Reintentando…' : 'Reintentar'}
        </button>
        <Link href={backHref} className="rounded-full border border-indigo-100 bg-white px-4 py-2 text-[13px] font-semibold text-primary">
          Volver a servicios
        </Link>
      </div>
    </div>
  )
}
