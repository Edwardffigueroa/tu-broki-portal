'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQueries } from '@tanstack/react-query'
import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { cn } from '@/shared/lib/utils'
import { asArray, text } from '@/web/features/inmuebles/components/list-state'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import {
  fetchServiceBundle,
  serviceBundleQueryKey,
} from '@/web/use-queries/fetch-service-bundle'
import { AnimatedProgress } from '@/shared/motion/animated-progress'
import { motion, useReducedMotion } from '@/shared/motion/react'
import { DURATION, EASE_OUT } from '@/shared/motion/tokens'
import type { OwnerProperty } from '@/shared/types/portal'

const WA = 'https://wa.me/573150949989'

type ServiceCardModel = {
  id: string
  propertyId: string
  propertyLabel: string
  title: string
  subtitle: string
  icon: string
  iconTone: string
  kind: 'insurance' | 'caso' | 'catalog'
  statusLabel: string
  statusTone: string
  progress?: number
  phaseLabel?: string
  footer?: string
  href: string
}

const CATALOG_FOR_EMPTY = [
  {
    id: 'cat-publicacion',
    title: 'Publicación + atención',
    subtitle: 'Multicanal 4 meses · filtro de interesados',
    icon: 'campaign',
    iconTone: 'bg-primary-fixed text-primary',
    price: '$499.000 COP',
    tag: 'Más pedido',
  },
  {
    id: 'cat-todo-arrendar',
    title: 'Todo para arrendar',
    subtitle: 'Publicación + contrato + firma digital',
    icon: 'description',
    iconTone: 'bg-secondary-fixed text-secondary',
    price: '$629.000 COP',
    tag: 'Arriendos',
  },
  {
    id: 'cat-antecedentes',
    title: 'Validación de antecedentes',
    subtitle: 'Identidad, listas y Reporte de Confianza',
    icon: 'verified_user',
    iconTone: 'bg-[#d8e2ff] text-[#004598]',
    price: '$39.000 COP',
    tag: 'Legal',
  },
  {
    id: 'cat-te-cuida',
    title: 'TuBroki Te Cuida',
    subtitle: 'Administración mensual + póliza SURA',
    icon: 'shield_with_house',
    iconTone: 'bg-primary-fixed text-primary',
    price: '$59.000/mes + póliza',
    tag: 'Gestión',
  },
] as const

function propertyLabel(p: OwnerProperty) {
  const name = p.name?.trim()
  if (name) return name.length > 22 ? `${name.slice(0, 20)}…` : name
  const addr = p.address.trim()
  return addr.length > 22 ? `${addr.slice(0, 20)}…` : addr
}

function mapInsurance(
  raw: unknown,
  property: OwnerProperty
): ServiceCardModel[] {
  return asArray(raw).map((item, i) => {
    const status = text(item.phase ?? item.status, 'En proceso').toLowerCase()
    const active = status.includes('activ') || status.includes('aprob') || status.includes('emit')
    const progress = active ? 100 : status.includes('pend') ? 35 : 60
    return {
      id: `ins-${text(item.id, String(i))}`,
      propertyId: property.id,
      propertyLabel: propertyLabel(property),
      title: text(item.provider ?? item.phase, 'Póliza de arriendo SURA'),
      subtitle: `${text(item.provider, 'SURA')} · ${propertyLabel(property)}`,
      icon: 'shield_with_house',
      iconTone: 'bg-primary-fixed/70 text-primary',
      kind: 'insurance' as const,
      statusLabel: active ? 'Activo' : text(item.phase ?? item.status, 'En curso'),
      statusTone: active
        ? 'bg-primary-fixed text-[#3323cc]'
        : 'bg-amber-50 text-amber-700',
      progress: active ? undefined : progress,
      phaseLabel: active ? undefined : text(item.phase, 'Solicitud'),
      footer: active
        ? `Cobertura activa · #${text(item.id, '—').slice(0, 8)}`
        : 'Tu asesor te acompaña en la emisión',
      href: `/mis-inmuebles/${property.id}?seccion=seguros`,
    }
  })
}

function mapCasos(raw: unknown, property: OwnerProperty): ServiceCardModel[] {
  return asArray(raw).map((item, i) => {
    const status = text(item.status, 'en_curso').toLowerCase()
    const done = status.includes('done') || status.includes('cerr') || status.includes('complet')
    const progress = done ? 100 : status.includes('pend') ? 25 : 55
    const title = text(item.title ?? item.itemName ?? item.type, 'Servicio en curso')
    const icon = title.toLowerCase().includes('foto')
      ? 'photo_camera'
      : title.toLowerCase().includes('limpi') || title.toLowerCase().includes('aseo')
        ? 'cleaning_services'
        : title.toLowerCase().includes('contr')
          ? 'description'
          : 'handyman'
    return {
      id: `caso-${text(item.id, String(i))}`,
      propertyId: property.id,
      propertyLabel: propertyLabel(property),
      title,
      subtitle: `${text(item.itemName ?? item.type, 'Operación')} · ${propertyLabel(property)}`,
      icon,
      iconTone:
        icon === 'cleaning_services'
          ? 'bg-secondary-fixed text-secondary'
          : 'bg-primary-fixed text-primary',
      kind: 'caso' as const,
      statusLabel: done ? 'Listo' : `${progress}%`,
      statusTone: done ? 'bg-emerald-50 text-emerald-700' : 'bg-emerald-50 text-emerald-700',
      progress: done ? undefined : progress,
      phaseLabel: done ? undefined : text(item.status, 'En curso'),
      footer: text(item.updatedAt ?? item.createdAt, 'En seguimiento con TuBroki'),
      href: `/mis-inmuebles/${property.id}?seccion=casos`,
    }
  })
}

export function ServiciosPage() {
  const { data: properties, isLoading: loadingProps } = useProperties()
  const items = properties ?? []
  const [filterId, setFilterId] = useState<string>('all')
  const serviceQueries = useQueries({
    queries: items.map((p) => ({
      queryKey: serviceBundleQueryKey(p.id),
      queryFn: () => fetchServiceBundle(p),
      enabled: items.length > 0,
      staleTime: 30_000,
    })),
  })

  const loadingServices = items.length > 0 && serviceQueries.some((q) => q.isLoading)

  const allServices: ServiceCardModel[] = []
  for (const q of serviceQueries) {
    if (!q.data) continue
    allServices.push(
      ...mapInsurance(q.data.seguros, q.data.property),
      ...mapCasos(q.data.casos, q.data.property)
    )
  }

  const filtered =
    filterId === 'all' ? allServices : allServices.filter((s) => s.propertyId === filterId)

  const countsByProperty = new Map<string, number>()
  for (const s of allServices) {
    countsByProperty.set(s.propertyId, (countsByProperty.get(s.propertyId) ?? 0) + 1)
  }

  const totalCount = allServices.length

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 py-0.5 lg:mx-0 lg:px-0">
        <FilterPill
          active={filterId === 'all'}
          label="Todos los inmuebles"
          count={totalCount}
          onClick={() => setFilterId('all')}
        />
        {items.map((p) => (
          <FilterPill
            key={p.id}
            active={filterId === p.id}
            label={propertyLabel(p)}
            count={countsByProperty.get(p.id) ?? 0}
            onClick={() => setFilterId(p.id)}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-[20px] font-semibold tracking-tight text-on-surface">
            Servicios contratados
          </h2>
          <span className="shrink-0 rounded-full bg-secondary-fixed px-2.5 py-0.5 text-[10px] font-bold text-[#2f2ebe]">
            {filtered.length} en curso
          </span>
        </div>
        <a
          href={WA}
          target="_blank"
          rel="noreferrer"
          className="flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-primary transition hover:text-primary-container"
        >
          Historial
          <Icon name="chevron_right" size={16} />
        </a>
      </div>

      {loadingProps || loadingServices ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : filtered.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filtered.map((s) => (
            <ServiceBentoCard key={s.id} service={s} />
          ))}
        </div>
      ) : (
        <EmptyServices filterId={filterId} properties={items} />
      )}

      {filtered.length > 0 ? (
        <div className="flex flex-col gap-3 pt-2">
          <div className="flex items-end justify-between px-1">
            <div>
              <h3 className="text-[17px] font-extrabold text-on-surface">También puedes sumar</h3>
              <p className="text-[12px] text-on-surface-variant">
                Catálogo TuBroki con precios fijos en COP.
              </p>
            </div>
          </div>
          <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0">
            {CATALOG_FOR_EMPTY.slice(0, 2).map((c) => (
              <a
                key={c.id}
                href={WA}
                target="_blank"
                rel="noreferrer"
                className="flex w-[280px] shrink-0 items-center gap-3 rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)] transition hover:shadow-[0_12px_32px_rgba(79,70,229,0.12)] lg:w-auto"
              >
                <div
                  className={cn(
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm',
                    c.iconTone
                  )}
                >
                  <Icon name={c.icon} size={26} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold text-on-surface">{c.title}</p>
                  <p className="truncate text-[12px] text-on-surface-variant">{c.price}</p>
                </div>
                <Icon name="north_east" className="text-primary" size={18} />
              </a>
            ))}
          </div>
        </div>
      ) : null}

      <div className="pt-1">
        <a
          href={WA}
          target="_blank"
          rel="noreferrer"
          className="motion-press motion-lift flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-container via-primary to-secondary px-6 py-4 text-[17px] font-semibold text-white shadow-[0_12px_28px_rgba(79,70,229,0.32)] hover:shadow-[0_16px_36px_rgba(79,70,229,0.4)]"
        >
          <Icon name="add_circle" size={24} />
          <span>+ Contratar servicio</span>
        </a>
      </div>
    </div>
  )
}

function FilterPill({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean
  label: string
  count: number
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-semibold motion-press transition-colors',
        active
          ? 'bg-primary text-white shadow-[0_4px_12px_rgba(53,37,205,0.25)]'
          : 'bg-white text-on-surface-variant shadow-sm hover:text-on-surface'
      )}
    >
      <span className="relative z-10">{label}</span>
      <span
        className={cn(
          'relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
          active ? 'bg-white/20 text-white' : 'bg-muted text-on-surface-variant'
        )}
      >
        {count}
      </span>
    </button>
  )
}

function ServiceBentoCard({ service }: { service: ServiceCardModel }) {
  const reduce = useReducedMotion()
  return (
    <motion.article
      className="relative flex flex-col gap-2 overflow-hidden rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)] transition-shadow duration-[var(--duration-ui)] hover:shadow-[0_12px_28px_-8px_rgba(79,70,229,0.1)]"
      whileTap={reduce ? undefined : { transform: 'scale(0.995)' }}
      transition={{ duration: DURATION.press, ease: EASE_OUT }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm',
              service.iconTone
            )}
          >
            <Icon name={service.icon} size={26} />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[17px] font-semibold text-on-surface">{service.title}</span>
            <span className="truncate text-[12px] text-on-surface-variant">{service.subtitle}</span>
          </div>
        </div>
        {service.progress != null ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {service.statusLabel} Hecho
          </span>
        ) : (
          <span
            className={cn(
              'inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold',
              service.statusTone
            )}
          >
            {service.statusLabel}
          </span>
        )}
      </div>

      {service.progress != null ? (
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="flex items-center justify-between text-[10px] font-semibold text-on-surface-variant">
            <span>Progreso</span>
            <span className="font-bold text-primary">{service.phaseLabel}</span>
          </div>
          <AnimatedProgress value={service.progress} />
        </div>
      ) : null}

      <div className="flex items-center justify-between pt-1">
        <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-on-surface-variant">
          <Icon
            name={service.kind === 'insurance' ? 'verified_user' : 'event_available'}
            className="shrink-0 text-primary"
            size={16}
          />
          <span className="truncate">{service.footer}</span>
        </div>
        <Link
          href={service.href}
          className="motion-press flex shrink-0 items-center gap-1 rounded-full bg-muted px-3.5 py-1.5 text-[12px] font-semibold text-primary transition hover:bg-[#e6e8ee]"
        >
          Explorar
          <Icon name="arrow_forward" size={15} />
        </Link>
      </div>
    </motion.article>
  )
}

function EmptyServices({
  filterId,
  properties,
}: {
  filterId: string
  properties: OwnerProperty[]
}) {
  const filteredProp =
    filterId === 'all' ? null : properties.find((p) => p.id === filterId) ?? null

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-2xl bg-white p-6 text-center shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary-fixed/20 via-transparent to-transparent" />
        <div className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-container/15 text-secondary">
          <Icon name="inventory_2" size={28} />
        </div>
        <h3 className="relative text-[17px] font-bold text-on-surface">
          {filteredProp
            ? `Sin servicios en ${propertyLabel(filteredProp)}`
            : 'Aún no tienes servicios contratados'}
        </h3>
        <p className="relative mx-auto mt-1 max-w-sm text-[13px] text-on-surface-variant">
          Contrata publicación, contrato, antecedentes o Te Cuida. Tarifas fijas; tú decides qué
          necesitas.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <p className="px-1 text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
          Recomendados para empezar
        </p>
        {CATALOG_FOR_EMPTY.map((c) => (
          <div
            key={c.id}
            className="flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={cn(
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm',
                    c.iconTone
                  )}
                >
                  <Icon name={c.icon} size={26} />
                </div>
                <div className="min-w-0">
                  <span className="mb-0.5 inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-on-surface-variant">
                    {c.tag}
                  </span>
                  <p className="truncate text-[17px] font-semibold text-on-surface">{c.title}</p>
                  <p className="truncate text-[12px] text-on-surface-variant">{c.subtitle}</p>
                </div>
              </div>
              <a
                href={WA}
                target="_blank"
                rel="noreferrer"
                aria-label={`Contratar ${c.title}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-primary transition hover:bg-[#e6e8ee]"
              >
                <Icon name="north_east" size={18} />
              </a>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-muted/70 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <Icon name="payments" className="text-secondary" size={18} />
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold text-on-surface-variant">Tarifa fija</span>
                  <span className="text-[12px] font-bold text-on-surface">{c.price}</span>
                </div>
              </div>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                Disponible
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
