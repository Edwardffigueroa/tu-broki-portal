'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { cn, formatCurrencyCop } from '@/shared/lib/utils'
import { catalogLabel, PROPERTY_TYPES } from '@/shared/lib/property-catalog-options'
import { useProperty } from '@/web/use-queries/hooks/use-properties'
import { statusLabel } from '@/web/features/inmuebles/lib/status-label'
import { ResumenSection } from '@/web/features/inmuebles/components/resumen-section'
import { DatosSection } from '@/web/features/inmuebles/components/datos-section'
import {
  AgendamientosSection,
  CasosSection,
  ContratosSection,
  FinancierosSection,
  IntegracionesSection,
  InteresadosSection,
  MensajesSection,
  PersonalSection,
  RecursosSection,
  SegurosSection,
} from '@/web/features/inmuebles/components/hub-extra-sections'
import { HUB_SECTIONS, parseHubSection, type HubSection } from '@/web/features/inmuebles/lib/hub-sections'
import { AnimatedTabContent } from '@/web/features/shell/animated-tab-content'
import { StaggerChild, StaggerGroup } from '@/shared/motion/reveal'

export function InmuebleHubPage({ id }: { id: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const seccion = parseHubSection(searchParams.get('seccion'))
  const { data, isLoading, isError, error, refetch } = useProperty(id)
  const setSeccion = (value: HubSection) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('seccion', value)
    router.replace(`/mis-inmuebles/${id}?${params.toString()}`)
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    )
  }

  if (isError || !data) {
    const notFound = error instanceof Error && error.message.includes('encontramos')
    return (
      <div className="rounded-3xl bg-white p-8 text-center bubble-shadow">
        <p className="text-[16px] font-semibold text-on-surface">
          {notFound ? 'No encontramos ese inmueble.' : 'No pudimos cargar el inmueble.'}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link
            href="/mis-inmuebles"
            className="rounded-full bg-muted px-5 py-2.5 text-[13px] font-bold text-on-surface"
          >
            Volver a la lista
          </Link>
          {!notFound && (
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-full bg-primary px-5 py-2.5 text-[13px] font-bold text-white"
            >
              Reintentar
            </button>
          )}
        </div>
      </div>
    )
  }

  const title = data.name?.trim() || data.address
  const typeLabel = catalogLabel(PROPERTY_TYPES, data.propertyType) ?? data.propertyType
  const price =
    data.rentalPrice != null && data.rentalPrice > 0
      ? formatCurrencyCop(data.rentalPrice)
      : 'Sin canon'

  return (
    <>
    <StaggerGroup className="flex flex-col gap-5 pb-28" delayChildren={0.03} stagger={0.04}>
      <StaggerChild className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => router.push('/mis-inmuebles')}
          className="-ml-2 flex items-center gap-1 rounded-full px-2 py-1 text-on-surface-variant transition hover:text-primary"
        >
          <Icon name="arrow_back_ios" size={18} />
          <span className="text-[12px] font-semibold">Inmuebles</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Compartir"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-on-surface-variant shadow-sm active:scale-95"
            onClick={() => {
              if (navigator.share) {
                void navigator
                  .share({
                    title: `${title} — TuBroki`,
                    url: window.location.href,
                  })
                  .catch(() => {})
              }
            }}
          >
            <Icon name="share" size={20} />
          </button>
          <button
            type="button"
            aria-label="Más opciones"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-on-surface-variant shadow-sm active:scale-95"
            onClick={() => setSeccion('datos')}
          >
            <Icon name="more_horiz" size={20} />
          </button>
        </div>
      </StaggerChild>

      <StaggerChild>
        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-3.5 shadow-sm">
          <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary-fixed to-secondary-fixed">
            <div className="absolute inset-0 flex items-center justify-center text-primary">
              <Icon name="apartment" size={32} filled />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-0.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {statusLabel(data.status)}
              </span>
              <span className="truncate rounded-full bg-primary-fixed px-2 py-0.5 text-[11px] font-semibold text-primary">
                {typeLabel}
              </span>
            </div>
            <h2 className="truncate text-[18px] font-bold text-on-surface">{title}</h2>
            <p className="truncate text-[12px] text-on-surface-variant">
              {data.neighborhood ? `${data.neighborhood}, ` : ''}
              {data.city}
            </p>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-[17px] font-bold leading-none text-primary">{price}</span>
              {data.rentalPrice ? (
                <span className="text-[11px] font-medium text-on-surface-variant">/ mes</span>
              ) : null}
            </div>
          </div>
        </div>
      </StaggerChild>

      <StaggerChild>
        <div className="grid grid-cols-5 gap-1.5 rounded-xl bg-muted p-2 text-center">
          {[
            ['Hab', data.bedrooms ?? '—'],
            ['Baños', data.bathrooms ?? '—'],
            ['Área', data.area != null ? `${data.area}m²` : '—'],
            ['Estac.', data.parkingSpaces ?? '—'],
            ['Estrato', data.estrato ?? '—'],
          ].map(([label, value]) => (
            <div key={String(label)} className="flex flex-col items-center">
              <span className="text-[11px] text-on-surface-variant">{label}</span>
              <span className="text-[13px] font-bold text-on-surface">{value}</span>
            </div>
          ))}
        </div>
      </StaggerChild>

      <StaggerChild>
        <StaggerGroup className="grid grid-cols-4 gap-2" delayChildren={0.02} stagger={0.035}>
          {(
            [
              {
                icon: 'report_problem',
                label: 'Reportar',
                tone: 'bg-[#ffdad6]/60 text-destructive',
                section: 'casos' as HubSection,
              },
              {
                icon: 'tune',
                label: 'Datos',
                tone: 'bg-primary-fixed text-primary',
                section: 'datos' as HubSection,
              },
              {
                icon: 'campaign',
                label: 'Publicar',
                tone: 'bg-secondary-container/20 text-secondary',
                section: 'resumen' as HubSection,
              },
              {
                icon: 'add_circle',
                label: 'Servicios',
                tone: 'bg-secondary-container/20 text-secondary',
                section: 'seguros' as HubSection,
              },
            ] as const
          ).map((a) => (
            <StaggerChild key={a.label}>
              <button
                type="button"
                onClick={() => setSeccion(a.section)}
                className="motion-press group flex w-full flex-col items-center justify-center rounded-xl bg-white p-2.5 shadow-sm transition hover:bg-muted"
              >
                <div
                  className={cn(
                    'mb-1 flex h-9 w-9 items-center justify-center rounded-lg transition-transform duration-[var(--duration-ui)] ease-[var(--ease-out)] group-hover:scale-105',
                    a.tone
                  )}
                >
                  <Icon name={a.icon} size={20} />
                </div>
                <span className="text-center text-[11px] font-semibold leading-tight text-on-surface">
                  {a.label}
                </span>
              </button>
            </StaggerChild>
          ))}
        </StaggerGroup>
      </StaggerChild>

      <StaggerChild>
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
          {HUB_SECTIONS.map((tab) => {
            const active = seccion === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSeccion(tab.value)}
                className={cn(
                  'shrink-0 rounded-full px-3.5 py-2 text-[12px] font-bold transition-colors duration-150 motion-press',
                  active
                    ? 'bg-gradient-to-r from-primary to-indigo-600 text-white shadow-[0_4px_14px_rgba(79,70,229,0.32)]'
                    : 'bg-white text-on-surface-variant shadow-sm hover:text-primary'
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </StaggerChild>

      <StaggerChild className="min-w-0">
        <AnimatedTabContent activeKey={seccion} tabKey="resumen">
          <ResumenSection property={data} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="mensajes">
          <MensajesSection propertyId={data.id} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="casos">
          <CasosSection propertyId={data.id} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="seguros">
          <SegurosSection propertyId={data.id} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="agendamientos">
          <AgendamientosSection propertyId={data.id} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="interesados">
          <InteresadosSection propertyId={data.id} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="datos">
          <DatosSection property={data} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="recursos">
          <RecursosSection property={data} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="contratos">
          <ContratosSection propertyId={data.id} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="financieros">
          <FinancierosSection propertyId={data.id} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="integraciones">
          <IntegracionesSection propertyId={data.id} />
        </AnimatedTabContent>
        <AnimatedTabContent activeKey={seccion} tabKey="personal">
          <PersonalSection propertyId={data.id} />
        </AnimatedTabContent>
      </StaggerChild>
    </StaggerGroup>

      {/* Outside stagger: `transform` on ancestors breaks `position: fixed` */}
      <div className="pointer-events-none fixed bottom-3 left-5 right-5 z-40 mx-auto max-w-md lg:left-[calc(18rem+1.25rem)]">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/90 p-2 shadow-[0_16px_32px_-6px_rgba(79,70,229,0.2)] backdrop-blur-xl motion-fade-in">
          <button
            type="button"
            title="Reportar incidencia"
            onClick={() => setSeccion('casos')}
            className="motion-press flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-muted text-on-surface transition hover:text-primary"
          >
            <Icon name="handyman" size={22} />
          </button>
          <Link
            href="/servicios"
            className="motion-press flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-[14px] font-bold text-white shadow-md"
          >
            <Icon name="add_business" size={20} />
            <span>Contratar servicios</span>
          </Link>
        </div>
      </div>
    </>
  )
}
