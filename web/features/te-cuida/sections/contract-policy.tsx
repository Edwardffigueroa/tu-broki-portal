import { formatCop } from '@/web/features/checkout/format'
import { adminFeeLabel, formatFriendlyDate, paymentDueDayLabel } from '../present'
import type { OwnerTeCuidaDetail } from '../types'
import { Fact, SectionCard } from './ui'

export function ContractSection({ contract }: { contract: OwnerTeCuidaDetail['contract'] }) {
  const start = formatFriendlyDate(contract.startDate) ?? '—'
  const end = formatFriendlyDate(contract.endDate) ?? '—'
  return (
    <SectionCard
      id="contrato"
      icon="description"
      title="Tu contrato"
      aside={
        contract.code ? (
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">{contract.code}</span>
        ) : null
      }
    >
      <dl className="grid grid-cols-2 gap-2.5">
        <Fact label="Inicio" value={start} />
        <Fact label="Fin" value={end} />
        <Fact label="Canon mensual" value={formatCop(contract.rentCop)} />
        <Fact label="Administración copropiedad" value={adminFeeLabel(contract)} />
        <Fact label="Día de pago" value={paymentDueDayLabel(contract.paymentDueDay)} />
        <Fact
          label="Reajuste IPC"
          value={formatFriendlyDate(contract.nextIpcAdjustmentDate) ?? 'Por definir'}
          hint={
            contract.lastIpcAdjustmentDate
              ? `Último: ${formatFriendlyDate(contract.lastIpcAdjustmentDate) ?? contract.lastIpcAdjustmentDate}`
              : 'Aún no se ha aplicado'
          }
        />
        <Fact label="Inquilino" value={contract.tenantShortName ?? 'Por confirmar'} />
      </dl>
    </SectionCard>
  )
}

export function PolicySection({ policy }: { policy: OwnerTeCuidaDetail['policy'] }) {
  return (
    <SectionCard id="poliza" icon="shield_with_house" title="Tu póliza">
      <dl className="grid grid-cols-2 gap-2.5">
        <Fact label="Aseguradora" value={policy.provider || 'SURA'} hint="La pagas directo a la aseguradora" />
        <Fact label="Número" value={policy.numberMasked ?? 'En expedición'} />
        <Fact label="Desde" value={formatFriendlyDate(policy.validFrom) ?? '—'} />
        <Fact label="Hasta" value={formatFriendlyDate(policy.validUntil) ?? '—'} />
      </dl>
    </SectionCard>
  )
}
