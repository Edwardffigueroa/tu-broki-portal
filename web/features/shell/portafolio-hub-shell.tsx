'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import { useOwnerServiceCount } from '@/web/use-queries/hooks/use-owner-service-count'

type PortafolioHubShellProps = {
  children: React.ReactNode
}

/**
 * Persistent chrome for Inmuebles ↔ Servicios.
 * Lives outside page remounts of the body content; tabs are Links (no full-page motion).
 */
export function PortafolioHubShell({ children }: PortafolioHubShellProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { data: properties } = useProperties()
  const { count: serviceCount, pendingPayments } = useOwnerServiceCount()
  const propertyCount = properties?.length ?? 0
  const active: 'inmuebles' | 'servicios' = pathname.startsWith('/servicios')
    ? 'servicios'
    : 'inmuebles'
  // Stay on the current filter when re-tapping Servicios; reset to all when coming from Inmuebles.
  const query = searchParams.toString()
  const serviciosHref =
    active === 'servicios' && query ? `/servicios?${query}` : '/servicios'

  return (
    <div className="flex w-full flex-col gap-5">
      <section className="flex flex-col gap-3 pt-1">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100/60 bg-white/95 px-3 py-1.5 shadow-sm">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[12px] text-white">
              <Icon name="auto_awesome" size={13} />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Hub propietario
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-100 bg-white/80 px-3 py-1 shadow-sm">
            <span className="motion-live-dot h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-semibold text-on-surface-variant">Portafolio en vivo</span>
          </div>
        </div>

        <div className="flex flex-col pl-1">
          <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-on-surface">
            Explora &amp; Gestiona
          </h1>
          <p className="mt-0.5 text-[14px] font-medium text-on-surface-variant">
            Tus arriendos en una vista clara y ágil. Sin comisiones, tú decides.
          </p>
        </div>

        <div
          className="flex items-center gap-1 rounded-2xl bg-muted p-1 shadow-inner lg:hidden"
          role="tablist"
          aria-label="Portafolio"
        >
          <HubTab
            href="/mis-inmuebles"
            active={active === 'inmuebles'}
            icon="apartment"
            label="Inmuebles"
            count={propertyCount}
          />
          <HubTab
            href={serviciosHref}
            active={active === 'servicios'}
            icon="handyman"
            label="Servicios"
            count={serviceCount}
            alert={pendingPayments > 0 ? `${pendingPayments} pagos por completar` : null}
          />
        </div>
      </section>

      {/* Body only — no enter animation wrapper */}
      <div className="min-w-0">{children}</div>
    </div>
  )
}

function HubTab({
  href,
  active,
  icon,
  label,
  count,
  alert = null,
}: {
  href: string
  active: boolean
  icon: string
  label: string
  count: number
  /** Unpaid purchases: amber dot + accessible label. */
  alert?: string | null
}) {
  return (
    <Link
      href={href}
      role="tab"
      aria-selected={active}
      prefetch
      className={cn(
        'flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors duration-150',
        active
          ? 'bg-primary-container text-white shadow-[0_4px_16px_rgba(79,70,229,0.28)]'
          : 'text-on-surface-variant hover:text-on-surface'
      )}
    >
      <Icon name={icon} size={18} filled={active} />
      <span>{label}</span>
      <span
        className={cn(
          'rounded-full px-2 py-0.5 text-[10px] font-bold',
          active ? 'bg-white/25 text-white' : 'bg-surface-container-high text-on-surface-variant'
        )}
      >
        {count}
      </span>
      {alert ? (
        <span className="h-2 w-2 rounded-full bg-amber-500" role="img" aria-label={alert} title={alert} />
      ) : null}
    </Link>
  )
}
