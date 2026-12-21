import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import type { LegacyServiceCard } from '@/web/use-queries/fetch-owner-service-tracks'
import { ProtocolProgress } from './protocol-progress'
import { PaymentTrackCard } from './payment-track-card'
import { TeCuidaDetailLink } from '@/web/features/te-cuida/te-cuida-detail-link'
import {
  childIcon,
  formatCoDate,
  phaseCaption,
  statusTone,
  trackIcon,
  trackProgress,
  servicioHref,
} from './present'
import type { OwnerServiceTrack } from './types'

export function ServiceTrackCard({
  track,
  propertyLabel,
  href,
  parentTitle,
  agentName,
}: {
  track: OwnerServiceTrack
  propertyLabel: string
  /** Si el servicio viene dentro de un paquete, lo dice arriba de la card. */
  parentTitle?: string | null
  /** Destino distinto al detalle del track (p. ej. una pieza que vive dentro de un paquete). */
  href?: string
  /** Agente de Operaciones asignado al caso. */
  agentName?: string | null
}) {
  // Unpaid purchase: payment chip + Reintentar / Ver estado instead of progress.
  if (track.payment) return <PaymentTrackCard payment={track.payment} label={propertyLabel} />

  const visual = trackIcon(track.kind, track.title)
  const percent = trackProgress(track)
  const phase = phaseCaption(track)
  const started = formatCoDate(track.lastMilestone?.at ?? track.startedAt)
  const live = track.status === 'in_progress' || track.status === 'pending'

  // The whole card stays clickable through a stretched main link (after:inset-0 on the
  // title link); «Ver detalle» sits above it with z-10, so there is never an <a> in an <a>.
  return (
    <article className="motion-press relative flex flex-col gap-2.5 overflow-hidden rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)] transition-shadow duration-[var(--duration-ui)] hover:shadow-[0_12px_28px_-8px_rgba(79,70,229,0.1)]">
      {parentTitle ? (
        <div className="-mt-0.5 flex items-center gap-1.5 self-start rounded-full bg-primary-fixed/60 px-3 py-1 text-[12px] font-bold text-primary">
          <Icon name="inventory_2" size={15} className="shrink-0" />
          <span className="truncate">Viene dentro de tu paquete {parentTitle}</span>
        </div>
      ) : null}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm',
              visual.tone,
            )}
          >
            <Icon name={visual.icon} size={26} />
          </div>
          <div className="flex min-w-0 flex-col">
            <Link
              href={href ?? servicioHref(track)}
              className="truncate text-[17px] font-semibold text-on-surface after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-primary"
            >
              {track.title}
              <span className="sr-only">. Ver pasos</span>
            </Link>
            <span className="truncate text-[12px] text-on-surface-variant">
              {track.payerLabel} · {propertyLabel}
              {agentName ? ` · Agente: ${agentName}` : ''}
            </span>
          </div>
        </div>
        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold',
            statusTone(track.status, track.attention),
          )}
        >
          {live && percent != null ? (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {percent}%
            </>
          ) : (
            track.statusLabel
          )}
        </span>
      </div>

      {track.phase && percent != null ? (
        <div className="flex flex-col gap-1.5 pt-0.5">
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-on-surface-variant">
            <span>Progreso del servicio</span>
            <span className="truncate font-bold text-primary">{phase}</span>
          </div>
          <ProtocolProgress
            current={track.phase.current}
            total={track.phase.total}
            percent={percent}
          />
        </div>
      ) : track.statusDetail ? (
        <p className="text-[12px] text-on-surface-variant">{track.statusDetail}</p>
      ) : null}

      {track.children.length > 0 ? (
        <ul className="divide-y divide-indigo-50 overflow-hidden rounded-xl bg-[#f1f3f9]/80">
          {track.children.map((child) => {
            const icon = childIcon(child.kind)
            const childLive = child.status === 'in_progress' || child.status === 'pending'
            const childPercent = trackProgress(child)
            const caption = phaseCaption(child)
            return (
              <li key={child.id} className="flex flex-col gap-1.5 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Icon name={icon.icon} className="shrink-0 text-primary" size={16} />
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold text-on-surface">{child.title}</p>
                      <p className="truncate text-[10px] font-semibold text-primary">
                        {caption ?? child.statusDetail ?? child.payerLabel}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                      statusTone(child.status, child.attention),
                    )}
                  >
                    {childLive && childPercent != null ? `${childPercent}%` : child.statusLabel}
                  </span>
                </div>
                {child.phase && childPercent != null ? (
                  <ProtocolProgress
                    current={child.phase.current}
                    total={child.phase.total}
                    percent={childPercent}
                    compact
                  />
                ) : null}
                {child.kind === 'te_cuida' ? (
                  <TeCuidaDetailLink link={child.teCuida} className="self-end" />
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[12px] text-on-surface-variant">
          <Icon
            name={track.kind === 'insurance_policy' ? 'verified_user' : 'event_available'}
            className="shrink-0 text-primary"
            size={16}
          />
          <span className="truncate">
            {track.lastMilestone?.label ?? 'En seguimiento'}
            {started ? ` · ${started}` : ''}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {track.kind === 'te_cuida' ? <TeCuidaDetailLink link={track.teCuida} /> : null}
          <span
            aria-hidden
            className="flex shrink-0 items-center gap-1 rounded-full bg-muted px-3.5 py-1.5 text-[12px] font-semibold text-primary"
          >
            Ver pasos
            <Icon name="arrow_forward" size={15} />
          </span>
        </div>
      </div>
    </article>
  )
}

export function LegacyServiceCardView({ card }: { card: LegacyServiceCard }) {
  return (
    <Link
      href={card.href}
      className="motion-press relative flex flex-col gap-2 overflow-hidden rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)] transition-shadow hover:shadow-[0_12px_28px_-8px_rgba(79,70,229,0.1)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm',
              card.iconTone,
            )}
          >
            <Icon name={card.icon} size={26} />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[17px] font-semibold text-on-surface">{card.title}</span>
            <span className="truncate text-[12px] text-on-surface-variant">{card.subtitle}</span>
          </div>
        </div>
        <span
          className={cn(
            'inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold',
            card.statusTone,
          )}
        >
          {card.statusLabel}
        </span>
      </div>
      {card.progress != null ? (
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="flex items-center justify-between text-[10px] font-semibold text-on-surface-variant">
            <span>Progreso</span>
            <span className="font-bold text-primary">{card.phaseLabel}</span>
          </div>
          <ProtocolProgress current={0} total={0} percent={card.progress} />
        </div>
      ) : null}
      <div className="flex items-center justify-between pt-1">
        <span className="truncate text-[12px] text-on-surface-variant">{card.footer}</span>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-muted px-3.5 py-1.5 text-[12px] font-semibold text-primary">
          Explorar
          <Icon name="arrow_forward" size={15} />
        </span>
      </div>
    </Link>
  )
}
