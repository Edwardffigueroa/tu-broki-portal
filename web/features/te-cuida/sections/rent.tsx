import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { formatCop } from '@/web/features/checkout/format'
import {
  TONE_CLASS,
  formatFriendlyDate,
  formatPeriodMonth,
  proofBadge,
  reminderLabel,
  reminderTone,
  rentStatusChip,
} from '../present'
import type { OwnerRentCycle } from '../types'
import { EmptyState, SectionCard, StatusChip } from './ui'

export function RentSection({ rent, tenantShortName }: { rent: OwnerRentCycle[]; tenantShortName: string | null }) {
  return (
    <SectionCard id="canon" icon="real_estate_agent" title="El canon de tu inquilino">
      {tenantShortName ? (
        <p className="-mt-1.5 mb-3 text-[12px] text-on-surface-variant">
          Paga {tenantShortName}. Nosotros le recordamos cada mes y te contamos aquí.
        </p>
      ) : null}
      {rent.length === 0 ? (
        <EmptyState icon="event_upcoming">
          Cuando empiece el contrato verás aquí cada pago del canon, con los recordatorios que le enviamos al inquilino.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {rent.map((cycle) => {
            const proof = proofBadge(cycle.proof)
            const confirmed = formatFriendlyDate(cycle.ownerConfirmedAt)
            return (
              <li key={cycle.periodMonth} className="flex flex-col gap-2 rounded-2xl border border-indigo-50 bg-[#f1f3f9]/70 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-on-surface">{formatPeriodMonth(cycle.periodMonth)}</p>
                    <p className="text-[12px] text-on-surface-variant">
                      <span className="font-semibold text-on-surface">{formatCop(cycle.expectedCop)}</span>
                      {` · Vence el ${formatFriendlyDate(cycle.dueDate) ?? cycle.dueDate}`}
                    </p>
                  </div>
                  <StatusChip chip={rentStatusChip(cycle.status)} label={cycle.statusLabel} />
                </div>
                {proof || confirmed ? (
                  <div className="flex flex-wrap gap-1.5">
                    {proof ? <StatusChip chip={proof.chip} label={proof.label} /> : null}
                    {confirmed ? (
                      <StatusChip chip={{ tone: 'success', icon: 'thumb_up' }} label={`Confirmaste que te llegó · ${confirmed}`} />
                    ) : null}
                  </div>
                ) : null}
                {cycle.reminders.length > 0 ? (
                  <ul aria-label={`Recordatorios de ${formatPeriodMonth(cycle.periodMonth)}`} className="flex flex-wrap gap-1.5">
                    {cycle.reminders.map((reminder) => (
                      <li
                        key={`${reminder.kind}-${reminder.sentAt}`}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          TONE_CLASS[reminderTone(reminder.kind)],
                        )}
                      >
                        <Icon name="notifications" size={12} />
                        {reminderLabel(reminder)}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </SectionCard>
  )
}
