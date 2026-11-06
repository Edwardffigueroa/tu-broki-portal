'use client'

import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import { PropertyListCard } from '@/web/features/inmuebles/components/property-list-card'

/** List body only — hub chrome lives in `(portafolio)/layout`. */
export function InmueblesListPage() {
  const { data, isLoading, isError, refetch } = useProperties()

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-4 overflow-hidden">
          <Skeleton className="h-80 w-[295px] shrink-0 rounded-[32px]" />
          <Skeleton className="h-80 w-[295px] shrink-0 rounded-[32px]" />
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-3xl border border-indigo-50 bg-white p-8 text-center bubble-shadow">
        <p className="text-on-surface-variant">No pudimos cargar tus inmuebles.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-full bg-gradient-to-r from-primary to-indigo-600 px-6 py-3 text-[14px] font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,0.38)]"
        >
          Reintentar
        </button>
      </div>
    )
  }

  const items = data ?? []

  if (items.length === 0) {
    return <EmptyPortfolio />
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-primary ring-4 ring-primary-fixed" />
          <h2 className="text-[17px] font-extrabold tracking-tight text-on-surface">Tus inmuebles</h2>
        </div>
        <Link
          href="/mis-inmuebles/nuevo"
          className="flex items-center gap-1 rounded-full bg-primary-fixed/60 px-3 py-1 text-[12px] font-bold text-primary transition-colors hover:bg-primary-fixed"
        >
          Nuevo <Icon name="arrow_forward" size={15} />
        </Link>
      </div>

      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-2 pt-1 lg:mx-0 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:overflow-visible lg:px-0">
        {items.map((p) => (
          <div key={p.id} className="w-[295px] shrink-0 snap-center lg:w-auto">
            <PropertyListCard property={p} />
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center pb-2 pt-3">
        <Link
          href="/mis-inmuebles/nuevo"
          className="motion-press flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-indigo-600 px-6 py-3.5 text-[12px] font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,0.38)]"
        >
          <Icon name="add_home" size={20} />
          <span>+ Nuevo inmueble</span>
        </Link>
      </div>
    </div>
  )
}

function EmptyPortfolio() {
  return (
    <div className="flex flex-col gap-6">
      <div className="relative flex w-full flex-col items-center overflow-hidden rounded-3xl bg-white p-6 text-center shadow-sm">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary-fixed/20 via-transparent to-transparent" />
        <div className="relative mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-fixed/40">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_10px_25px_-5px_rgba(79,70,229,0.18)]">
            <Icon name="domain_disabled" className="text-primary" size={32} />
          </div>
        </div>
        <h2 className="relative mb-1 text-[20px] font-extrabold tracking-tight text-on-surface">
          Tu portafolio está listo para despegar
        </h2>
        <p className="relative mb-6 max-w-xs text-[14px] text-on-surface-variant">
          Aún no tienes inmuebles registrados. Da de alta tu primera unidad para gestionar fotos,
          visitas e interesados.
        </p>
        <Link
          href="/mis-inmuebles/nuevo"
          className="relative flex w-full max-w-xs items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary-container px-6 py-3.5 text-[14px] font-bold text-white shadow-lg"
        >
          <Icon name="add_business" size={20} />
          <span>+ Registrar mi primer inmueble</span>
        </Link>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-end justify-between px-1">
          <div>
            <h3 className="text-[17px] font-extrabold tracking-tight text-on-surface">
              Servicios para comenzar
            </h3>
            <p className="text-[12px] text-on-surface-variant">
              Prepara tu propiedad con tarifas fijas TuBroki.
            </p>
          </div>
          <Link href="/servicios" className="flex items-center text-[12px] font-bold text-primary">
            Ver catálogo <Icon name="chevron_right" size={16} />
          </Link>
        </div>
        {[
          {
            title: 'Todo para arrendar',
            desc: 'Publicación, contrato y acompañamiento — $629.000 COP',
            tag: 'Arriendos',
            cta: 'Cotizar',
          },
          {
            title: 'Publicación + atención',
            desc: 'Anuncio multicanal y filtro de interesados — $499.000 COP',
            tag: 'Más pedido',
            cta: 'Agendar',
          },
          {
            title: 'Validación de antecedentes',
            desc: 'Identidad, listas y Reporte de Confianza — $39.000 COP',
            tag: 'Legal',
            cta: 'Solicitar',
          },
        ].map((s) => (
          <div
            key={s.title}
            className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm"
          >
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="mb-0.5 w-fit rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-on-surface-variant">
                {s.tag}
              </span>
              <h4 className="truncate text-[15px] font-bold leading-tight text-on-surface">{s.title}</h4>
              <p className="line-clamp-1 text-[12px] text-on-surface-variant">{s.desc}</p>
            </div>
            <a
              href="https://wa.me/573150949989"
              target="_blank"
              rel="noreferrer"
              className="flex h-9 flex-shrink-0 items-center gap-1 rounded-full bg-muted px-3.5 text-[12px] font-bold text-primary"
            >
              {s.cta} <Icon name="arrow_forward" size={16} />
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
