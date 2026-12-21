'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { createSupabaseBrowserClient } from '@/shared/lib/supabase/browser'
import { useMe } from '@/web/use-queries/hooks/use-me'
import { useProperties } from '@/web/use-queries/hooks/use-properties'
import { motion, useReducedMotion } from '@/shared/motion/react'
import { DURATION, EASE_OUT } from '@/shared/motion/tokens'
import { AiStar } from '@/web/features/expert/ai-star'
import { DaptaBrokiWidget } from '@/web/features/chat/dapta-broki-widget'
import { NotificationsBell } from '@/web/features/notifications/notifications-bell'
import {
  FINANZAS_SUBNAV,
  finanzasSectionLabel,
  isFinanzasPath,
} from '@/web/features/finanzas/finanzas-nav'
import { CATALOG_SECTIONS, sectionHref } from '@/web/features/servicios/catalog-sections'
import { useSectionCounts } from '@/web/features/servicios/use-section-counts'
import {
  INMUEBLE_PARAM,
  isServicioDetailPath,
  withInmueble,
} from '@/web/features/servicios/paths'

/** Estado seleccionado del submenú de Servicios (mismo ámbar para todas las opciones). */
const SUBNAV_SELECTED =
  'bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-[0_6px_14px_-4px_rgba(217,119,6,0.55)]'

const DESKTOP_NAV = [
  { href: '/expert', label: 'TuBroki Expert', icon: 'auto_awesome', expert: true },
  { href: '/servicios', label: 'Servicios', icon: 'home_repair_service' },
  { href: '/mis-inmuebles', label: 'Inmuebles', icon: 'real_estate_agent' },
  { href: '/finanzas', label: 'Finanzas', icon: 'account_balance_wallet' },
  { href: '/cuenta', label: 'Cuenta', icon: 'group' },
] as const

const MOBILE_TABS = [
  {
    href: '/mis-inmuebles',
    label: 'Inmuebles',
    icon: 'apartment',
    match: (p: string) => p.startsWith('/mis-inmuebles') && !p.includes('/nuevo'),
  },
  {
    href: '/servicios',
    label: 'Servicios',
    icon: 'build_circle',
    match: (p: string) => p.startsWith('/servicios'),
  },
  { href: '/mis-inmuebles/nuevo', label: 'Crear', icon: 'add', fab: true as const },
  {
    href: '/finanzas/transacciones',
    label: 'Finanzas',
    icon: 'account_balance_wallet',
    match: (p: string) => p === '/finanzas' || p.startsWith('/finanzas/'),
  },
  {
    href: '/cuenta',
    label: 'Cuenta',
    icon: 'groups',
    match: (p: string) => p.startsWith('/cuenta'),
  },
] as const

function isDetailStack(pathname: string) {
  return (
    (/^\/mis-inmuebles\/[^/]+/.test(pathname) &&
      !pathname.endsWith('/nuevo') &&
      !pathname.endsWith('/publicar')) ||
    isServicioDetailPath(pathname)
  )
}

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const qc = useQueryClient()
  const { data: me } = useMe()
  const { data: properties, isLoading: loadingProperties } = useProperties()
  const reduce = useReducedMotion()

  const signOut = async () => {
    const supabase = createSupabaseBrowserClient()
    await supabase.auth.signOut()
    qc.clear()
    router.push('/login')
  }

  const firstName = me?.name?.split(' ')[0] || 'Propietario'
  const initials =
    `${me?.name?.[0] ?? ''}${me?.lasname?.[0] ?? ''}`.toUpperCase() || 'TB'
  const immersiveExpert = pathname.startsWith('/expert')
  const hideMobileDock = isDetailStack(pathname) || immersiveExpert
  const onServicios = pathname.startsWith('/servicios')
  const onFinanzas = isFinanzasPath(pathname)
  const propertyItems = properties ?? []
  const rawServiciosInmueble = searchParams.get(INMUEBLE_PARAM)
  /**
   * Mientras cargan los inmuebles se conserva el filtro tal cual viene en la URL (no se pierde al hacer clic);
   * ya cargados, un id desconocido cae a “Todos” — igual que `useOwnerServices`.
   */
  const serviciosInmueble =
    rawServiciosInmueble && (loadingProperties || propertyItems.some((p) => p.id === rawServiciosInmueble))
      ? rawServiciosInmueble
      : null
  const { counts: sectionCounts, total: servicesTotal, isLoading: loadingSectionCounts } = useSectionCounts({
    inmuebleId: serviciosInmueble,
    enabled: onServicios,
  })
  const pageTitle = pathname.startsWith('/expert')
    ? 'Expert'
    : isServicioDetailPath(pathname)
      ? 'Detalle'
      : onServicios
        ? 'Servicios'
        : onFinanzas
        ? finanzasSectionLabel(pathname)
        : pathname.startsWith('/cuenta')
          ? 'Cuenta'
          : 'Inmuebles'

  return (
    <div
      className={cn(
        'min-h-dvh text-on-surface',
        immersiveExpert ? 'bg-[#1a1040]' : 'bg-surface'
      )}
    >
      <aside className="fixed left-0 top-0 z-50 hidden h-full w-72 flex-col justify-between bg-white p-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] lg:flex">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-[0_10px_30px_-5px_rgba(79,70,229,0.35)]">
              <Icon name="apartment" size={22} />
            </div>
            <div className="flex flex-col">
              <span className="text-[17px] font-semibold tracking-tight text-on-surface">TuBroki</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                Portal propietario
              </span>
            </div>
          </div>
          <nav className="flex flex-col gap-1" aria-label="Navegación principal">
            {DESKTOP_NAV.map((item) => {
              const isExpert = 'expert' in item && item.expert
              const isServicios = item.href === '/servicios'
              const isFinanzas = item.href === '/finanzas'
              const active =
                item.href === '/mis-inmuebles'
                  ? pathname.startsWith('/mis-inmuebles')
                  : pathname.startsWith(item.href)

              if (isFinanzas) {
                return (
                  <div key={item.href} className="flex flex-col gap-0.5">
                    <Link
                      href="/finanzas/transacciones"
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative flex items-center gap-3 rounded-xl px-4 py-2.5 text-on-surface-variant transition-colors duration-[var(--duration-ui)] ease-[var(--ease-out)] hover:bg-muted hover:text-on-surface',
                        active && 'font-semibold text-white hover:text-white'
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId={reduce ? undefined : 'desktop-nav-glow'}
                          className="pointer-events-none absolute inset-0 -z-0 rounded-xl bg-primary-container shadow-[0_10px_20px_-5px_rgba(79,70,229,0.25)]"
                          transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                        />
                      ) : null}
                      <Icon name={item.icon} size={20} filled={active} className="relative z-10" />
                      <span className="relative z-10 text-[14px] font-semibold">{item.label}</span>
                    </Link>
                    <nav
                      className="ml-4 flex flex-col gap-0.5 border-l border-indigo-100 py-1 pl-2"
                      aria-label="Secciones de finanzas"
                    >
                      {FINANZAS_SUBNAV.map((sub) => {
                        const selected = pathname.startsWith(sub.href)
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            aria-current={selected ? 'page' : undefined}
                            className={cn(
                              'truncate rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors',
                              selected
                                ? 'bg-primary-fixed text-primary'
                                : 'text-on-surface-variant hover:bg-muted hover:text-on-surface'
                            )}
                          >
                            {sub.label}
                          </Link>
                        )
                      })}
                    </nav>
                  </div>
                )
              }

              if (isServicios) {
                return (
                  <div key={item.href} className="flex flex-col gap-0.5">
                    <Link
                      href="/servicios"
                      aria-current={pathname === '/servicios' ? 'page' : undefined}
                      className={cn(
                        'relative flex items-center gap-3 rounded-xl px-4 py-2.5 text-on-surface-variant transition-colors duration-[var(--duration-ui)] ease-[var(--ease-out)] hover:bg-muted hover:text-on-surface',
                        active && 'font-semibold text-white hover:text-white'
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId={reduce ? undefined : 'desktop-nav-glow'}
                          className="pointer-events-none absolute inset-0 -z-0 rounded-xl bg-primary-container shadow-[0_10px_20px_-5px_rgba(79,70,229,0.25)]"
                          transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                        />
                      ) : null}
                      <Icon name={item.icon} size={20} filled={active} className="relative z-10" />
                      <span className="relative z-10 text-[14px] font-semibold">{item.label}</span>
                    </Link>
                    {onServicios ? (
                      <nav
                        className="ml-4 flex flex-col gap-0.5 border-l border-indigo-100 py-1 pl-2"
                        aria-label="Secciones de servicios"
                      >
                        <Link
                          href={withInmueble('/servicios', serviciosInmueble)}
                          aria-current={pathname === '/servicios' ? 'page' : undefined}
                          className={cn(
                            'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors',
                            pathname === '/servicios' || isServicioDetailPath(pathname)
                              ? SUBNAV_SELECTED
                              : 'text-on-surface-variant hover:bg-muted hover:text-on-surface'
                          )}
                        >
                          <span className="truncate">Servicios contratados</span>
                          {loadingSectionCounts ? null : (
                            <span
                              className={cn(
                                'ml-auto min-w-[20px] shrink-0 rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold tabular-nums',
                                pathname === '/servicios' || isServicioDetailPath(pathname)
                                  ? 'bg-white/25 text-white'
                                  : servicesTotal > 0
                                    ? 'bg-primary-fixed text-primary'
                                    : 'bg-muted text-on-surface-variant'
                              )}
                              aria-label={`${servicesTotal} servicio${servicesTotal === 1 ? '' : 's'} contratado${servicesTotal === 1 ? '' : 's'}`}
                            >
                              {servicesTotal}
                            </span>
                          )}
                        </Link>
                        {CATALOG_SECTIONS.map((section) => {
                          const selected = pathname === `/servicios/productos/${section.slug}`
                          return (
                            <Link
                              key={section.slug}
                              href={sectionHref(section.slug, serviciosInmueble)}
                              aria-current={selected ? 'page' : undefined}
                              className={cn(
                                'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] transition-colors',
                                section.premium ? 'mt-1 font-extrabold' : 'font-semibold',
                                selected
                                  ? SUBNAV_SELECTED
                                  : section.premium
                                    ? 'text-on-surface hover:bg-muted'
                                    : 'text-on-surface-variant hover:bg-muted hover:text-on-surface'
                              )}
                            >
                              <span className="truncate">{section.title}</span>
                              {section.premium ? (
                                <Icon
                                  name="workspace_premium"
                                  size={16}
                                  filled
                                  className={cn('shrink-0', selected ? 'text-white' : 'text-amber-500')}
                                />
                              ) : null}
                              {loadingSectionCounts ? null : (
                                <span
                                  className={cn(
                                    'ml-auto min-w-[20px] shrink-0 rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold tabular-nums',
                                    selected
                                      ? 'bg-white/25 text-white'
                                      : sectionCounts[section.slug] > 0
                                        ? 'bg-primary-fixed text-primary'
                                        : 'bg-muted text-on-surface-variant'
                                  )}
                                  aria-label={`${sectionCounts[section.slug]} contratado${sectionCounts[section.slug] === 1 ? '' : 's'}`}
                                >
                                  {sectionCounts[section.slug]}
                                </span>
                              )}
                            </Link>
                          )
                        })}
                      </nav>
                    ) : null}
                  </div>
                )
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex items-center gap-3 rounded-xl px-4 py-2.5 text-on-surface-variant transition-colors duration-[var(--duration-ui)] ease-[var(--ease-out)] hover:bg-muted hover:text-on-surface',
                    active && !isExpert && 'font-semibold text-white hover:text-white',
                    isExpert &&
                      !active &&
                      'bg-gradient-to-r from-violet-50 to-amber-50/80 text-primary hover:from-violet-100 hover:to-amber-50',
                    isExpert &&
                      active &&
                      'font-semibold text-white hover:text-white'
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId={reduce ? undefined : 'desktop-nav-glow'}
                      className={cn(
                        'pointer-events-none absolute inset-0 -z-0 rounded-xl shadow-[0_10px_20px_-5px_rgba(79,70,229,0.25)]',
                        isExpert
                          ? 'bg-gradient-to-r from-violet-600 via-indigo-600 to-amber-500'
                          : 'bg-primary-container'
                      )}
                      transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                    />
                  ) : null}
                  {isExpert ? (
                    <AiStar
                      size={20}
                      className={cn('relative z-10', active ? 'text-amber-200' : 'text-violet-600')}
                    />
                  ) : (
                    <Icon name={item.icon} size={20} filled={active} className="relative z-10" />
                  )}
                  <span className="relative z-10 text-[14px] font-semibold">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-muted p-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                Soporte
              </span>
              <a
                href="https://wa.me/573150949989"
                target="_blank"
                rel="noreferrer"
                className="text-[12px] font-semibold text-primary"
              >
                WhatsApp TuBroki
              </a>
            </div>
            <Icon name="support_agent" className="text-primary" size={22} />
          </div>
          <div className="flex items-center gap-3 px-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-sm font-bold text-primary">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">
                {me?.name ? `${me.name} ${me.lasname ?? ''}` : 'Tu cuenta'}
              </p>
              <p className="truncate text-[11px] text-on-surface-variant">{me?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="motion-press w-full rounded-xl bg-white px-3 py-2.5 text-[12px] font-semibold text-on-surface-variant shadow-sm transition hover:text-primary"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header
          className={cn(
            'fixed top-0 z-50 w-full pt-safe backdrop-blur-2xl lg:left-72 lg:right-0 lg:w-auto',
            immersiveExpert
              ? 'border-b border-white/5 bg-[#1a1040]/70 lg:bg-[#1a1040]/55'
              : 'bg-surface/85 lg:bg-surface/80 lg:shadow-[0_1px_8px_rgba(0,0,0,0.04)]'
          )}
        >
          <div className="flex h-16 items-center justify-between gap-2 px-5 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
              <div
                className={cn(
                  'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-2xl border shadow-sm',
                  immersiveExpert
                    ? 'border-white/15 bg-white/10'
                    : 'border-indigo-50/80 bg-white'
                )}
              >
                {immersiveExpert ? (
                  <AiStar size={18} className="text-amber-200" />
                ) : (
                  <Icon name="apartment" className="text-primary" size={20} filled />
                )}
              </div>
              <div className="flex min-w-0 flex-col">
                <span
                  className={cn(
                    'truncate text-[10px] font-bold uppercase tracking-wider',
                    immersiveExpert ? 'text-violet-200/70' : 'text-on-surface-variant/80'
                  )}
                >
                  Hola, {firstName} ✨
                </span>
                <motion.span
                  key={pageTitle}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                  className={cn(
                    'truncate text-[17px] font-extrabold tracking-tight',
                    immersiveExpert ? 'text-white' : 'text-on-surface'
                  )}
                >
                  {pageTitle}
                </motion.span>
              </div>
            </div>

            <div
              className={cn(
                'hidden items-center gap-2 text-[12px] font-semibold lg:flex',
                immersiveExpert ? 'text-violet-200/70' : 'text-on-surface-variant'
              )}
            >
              <span>Panel</span>
              <Icon name="chevron_right" size={14} />
              <span className={cn('font-semibold', immersiveExpert ? 'text-white' : 'text-on-surface')}>
                {immersiveExpert ? 'TuBroki Expert' : 'Gestión de portafolio'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/expert"
                aria-label="TuBroki Expert"
                aria-current={immersiveExpert ? 'page' : undefined}
                className={cn(
                  'motion-press relative flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition lg:hidden',
                  immersiveExpert
                    ? 'border-violet-300/60 bg-gradient-to-br from-violet-600 to-indigo-600 text-amber-200'
                    : 'border-violet-100 bg-gradient-to-br from-violet-50 to-amber-50 text-violet-600'
                )}
              >
                <AiStar size={18} />
              </Link>
              <NotificationsBell immersive={immersiveExpert} />
              <Link
                href="/cuenta"
                aria-label="Perfil"
                className="motion-press flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-primary-fixed to-secondary-fixed p-0.5 shadow-sm"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-[12px] font-bold text-white ring-2 ring-white">
                  {initials.slice(0, 1)}
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main
          className={cn(
            'relative min-h-dvh w-full px-5 pt-20',
            immersiveExpert ? 'bg-transparent pb-0 lg:px-8 lg:pb-0' : 'bg-surface',
            !immersiveExpert && (hideMobileDock ? 'pb-10' : 'pb-36'),
            !immersiveExpert && 'lg:px-8 lg:pb-12'
          )}
        >
          {children}
        </main>
      </div>

      {!hideMobileDock && (
        <nav className="pointer-events-none fixed bottom-0 z-50 w-full pb-safe lg:hidden">
          <div className="pointer-events-auto px-5 pb-3 pt-1">
            <div className="flex h-16 items-center justify-between rounded-[32px] border border-indigo-100/70 bg-white/95 px-3 shadow-[0_14px_36px_rgba(79,70,229,0.16)] backdrop-blur-2xl">
              {MOBILE_TABS.map((tab) => {
                if ('fab' in tab && tab.fab) {
                  return (
                    <div key={tab.href} className="flex items-center justify-center px-1">
                      <motion.div
                        whileTap={reduce ? undefined : { transform: 'scale(0.96)' }}
                        transition={{ duration: DURATION.press, ease: EASE_OUT }}
                      >
                        <Link
                          href={tab.href}
                          aria-label="Crear nuevo inmueble"
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-primary to-secondary-container text-white shadow-[0_8px_20px_rgba(79,70,229,0.38)]"
                        >
                          <Icon name="add" size={26} />
                        </Link>
                      </motion.div>
                    </div>
                  )
                }
                const active = 'match' in tab && tab.match(pathname)
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={cn(
                      'relative flex h-12 min-w-[54px] flex-col items-center justify-center transition-colors duration-[var(--duration-ui)]',
                      active
                        ? 'font-bold text-primary'
                        : 'font-medium text-on-surface-variant/80 hover:text-primary'
                    )}
                  >
                    {active && !reduce ? (
                      <motion.span
                        layoutId="mobile-tab-indicator"
                        className="absolute -top-0.5 h-1 w-5 rounded-full bg-primary"
                        transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                      />
                    ) : null}
                    <span className="flex flex-col items-center">
                      <Icon name={tab.icon} size={22} filled={Boolean(active)} />
                      <span className="text-[11px] font-bold">{tab.label}</span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </nav>
      )}
      <DaptaBrokiWidget />
    </div>
  )
}
