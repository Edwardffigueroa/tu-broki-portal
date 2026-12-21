import { Icon } from '@/shared/components/ui/icon'
import {
  formatFriendlyDate,
  incidentChip,
  incidentKindLabel,
  milestoneBadge,
  milestoneIcon,
  sortMilestones,
} from '../present'
import type { OwnerTeCuidaDetail } from '../types'
import { EmptyState, SectionCard, StatusChip } from './ui'

export function MilestonesSection({ milestones }: { milestones: OwnerTeCuidaDetail['milestones'] }) {
  const sorted = sortMilestones(milestones)
  return (
    <SectionCard id="proximas-fechas" icon="event_upcoming" title="Próximas fechas">
      {sorted.length === 0 ? (
        <EmptyState icon="calendar_month">
          Aún no hay fechas clave. Te avisamos antes de la renovación de la póliza, el reajuste IPC y el fin del contrato.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-2">
          {sorted.map((milestone) => {
            const badge = milestoneBadge(milestone.status)
            return (
              <li
                key={`${milestone.type}-${milestone.dueDate}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-50 bg-[#f1f3f9]/70 p-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Icon name={milestoneIcon(milestone.type)} className="shrink-0 text-primary" size={20} />
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-on-surface">{milestone.label}</p>
                    <p className="text-[12px] text-on-surface-variant">
                      {formatFriendlyDate(milestone.dueDate) ?? milestone.dueDate}
                    </p>
                  </div>
                </div>
                <StatusChip chip={badge.chip} label={badge.label} />
              </li>
            )
          })}
        </ul>
      )}
    </SectionCard>
  )
}

export function IncidentsSection({ incidents }: { incidents: OwnerTeCuidaDetail['incidents'] }) {
  return (
    <SectionCard id="reclamos" icon="construction" title="Reclamos y arreglos">
      {incidents.length === 0 ? (
        <EmptyState icon="home_repair_service">
          No tienes reclamos ni arreglos abiertos. Si pasa algo en el inmueble, el inquilino nos escribe y tú lo ves aquí.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-2">
          {incidents.map((incident) => (
            <li key={incident.code} className="flex flex-col gap-1.5 rounded-2xl border border-indigo-50 bg-[#f1f3f9]/70 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-on-surface">{incident.title}</p>
                  <p className="text-[12px] text-on-surface-variant">
                    {incident.code} · {incidentKindLabel(incident.kind)} · {formatFriendlyDate(incident.createdAt) ?? ''}
                  </p>
                </div>
                <StatusChip chip={incidentChip(incident.status, incident.needsYourApproval)} label={incident.statusLabel} />
              </div>
              {incident.needsYourApproval ? (
                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-amber-900">
                  <Icon name="chat" size={15} />
                  Tu asesor te va a pedir aprobación por WhatsApp.
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}

export function TimelineSection({ timeline }: { timeline: OwnerTeCuidaDetail['timeline'] }) {
  return (
    <SectionCard id="bitacora" icon="history" title="Bitácora">
      {timeline.length === 0 ? (
        <EmptyState icon="history">Aquí vas a ver cada novedad de tu administración, con su fecha.</EmptyState>
      ) : (
        <ol className="relative flex flex-col gap-3 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-indigo-100">
          {timeline.map((event, index) => (
            <li key={`${event.at}-${index}`} className="relative pl-6">
              <span className="absolute top-1.5 left-0 h-4 w-4 rounded-full border-2 border-white bg-primary" aria-hidden />
              <p className="text-[13px] font-semibold text-on-surface">{event.label}</p>
              <p className="text-[11px] text-on-surface-variant">
                <time dateTime={event.at}>{formatFriendlyDate(event.at) ?? ''}</time>
              </p>
            </li>
          ))}
        </ol>
      )}
    </SectionCard>
  )
}
