import { formatCop } from '@/web/features/checkout/format'
import { feeStatusChip, formatFriendlyDate, formatPeriodMonth, safePayHref } from '../present'
import type { OwnerTeCuidaFee } from '../types'
import { EmptyState, PayButton, SectionCard, StatusChip } from './ui'

export function FeesSection({ fees }: { fees: OwnerTeCuidaFee[] }) {
  return (
    <SectionCard id="cuotas" icon="payments" title="Tus cuotas de Te Cuida">
      {fees.length === 0 ? (
        <EmptyState icon="receipt">
          Aún no hay cuotas registradas. Cuando generemos la primera, la ves aquí con su link de pago.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {fees.map((fee) => {
            const payHref =
              fee.status === 'pending' || fee.status === 'overdue' ? safePayHref(fee.payHref) : null
            const due = formatFriendlyDate(fee.dueDate) ?? fee.dueDate
            const paid = formatFriendlyDate(fee.paidAt)
            return (
              <li
                key={fee.periodMonth}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-50 bg-[#f1f3f9]/70 p-3"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-on-surface">{formatPeriodMonth(fee.periodMonth)}</p>
                  <p className="text-[12px] text-on-surface-variant">
                    <span className="font-semibold text-on-surface">{formatCop(fee.amountCop)}</span>
                    {fee.status === 'paid' && paid ? ` · Pagada el ${paid}` : ` · Vence el ${due}`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusChip chip={feeStatusChip(fee.status)} label={fee.statusLabel} />
                  {payHref ? <PayButton href={payHref} /> : null}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-3 text-[11px] text-on-surface-variant">
        El pago se abre en una página segura de TuBroki. Si no ves el botón, escríbele a tu asesor y te enviamos el link.
      </p>
    </SectionCard>
  )
}
