import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import {
  TONE_CLASS,
  adminStatusChip,
  daysUntil,
  feesSummary,
  formatFriendlyDate,
  formatPeriodMonth,
  latestRent,
  monthlyFeeLabel,
  monthlyFeePitch,
  rentStatusChip,
  safePayHref,
  teCuidaAlert,
  type Tone,
} from '../present'
import type { OwnerTeCuidaDetail } from '../types'
import { PayButton, StatusChip } from './ui'

export function TeCuidaHero({ detail }: { detail: OwnerTeCuidaDetail }) {
  const { administration, property } = detail
  const chip = adminStatusChip(administration.status)
  const since = formatFriendlyDate(administration.startedAt)
  const address = [property.address, property.city].filter(Boolean).join(', ')
  return (
    <section
      aria-labelledby="te-cuida-titulo"
      className="relative overflow-hidden rounded-3xl border border-primary-fixed/40 bg-white p-5 shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-800 shadow-sm">
          <Icon name="manage_accounts" size={28} filled />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-primary">
              {administration.code}
            </span>
            <StatusChip chip={chip} label={administration.statusLabel} />
          </div>
          <h2 id="te-cuida-titulo" className="text-[20px] font-bold tracking-tight text-on-surface">
            TuBroki Te Cuida
          </h2>
          <p className="mt-0.5 text-[15px] font-bold text-primary">{monthlyFeeLabel(administration.monthlyFeeCop)}</p>
          <p className="mt-1 text-[13px] text-on-surface-variant">{monthlyFeePitch(administration.monthlyFeeCop)}</p>
          {since ? (
            <p className="mt-1 text-[12px] font-semibold text-on-surface-variant">Activa desde el {since}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-50 bg-[#f1f3f9]/80 p-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Icon name="home" className="shrink-0 text-primary" size={20} />
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-on-surface">
              {property.name || property.address}
              {property.publicCode ? (
                <span className="ml-1.5 text-[11px] font-bold text-on-surface-variant">{property.publicCode}</span>
              ) : null}
            </p>
            {address ? <p className="truncate text-[12px] text-on-surface-variant">{address}</p> : null}
          </div>
        </div>
        <Link
          href={`/mis-inmuebles/${encodeURIComponent(property.id)}`}
          className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-indigo-100 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Ver inmueble
          <Icon name="arrow_forward" size={15} />
        </Link>
      </div>
    </section>
  )
}

export function TeCuidaAlertBanner({ detail }: { detail: OwnerTeCuidaDetail }) {
  const alert = teCuidaAlert(detail)
  if (!alert) return null
  const payHref = alert.fee ? safePayHref(alert.fee.payHref) : null
  return (
    <div
      role={alert.tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4', TONE_CLASS[alert.tone])}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Icon name={alert.icon} className="mt-0.5 shrink-0" size={22} />
        <div className="min-w-0">
          <p className="text-[14px] font-bold">{alert.title}</p>
          <p className="text-[13px] opacity-90">{alert.body}</p>
        </div>
      </div>
      {payHref ? <PayButton href={payHref} /> : null}
    </div>
  )
}

function Tile({ icon, label, value, hint, tone }: { icon: string; label: string; value: string; hint: string; tone: Tone }) {
  return (
    <li className="flex flex-col gap-1 rounded-2xl bg-white p-3.5 shadow-[0_10px_25px_-12px_rgba(0,0,0,0.08)]">
      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
        <Icon name={icon} size={15} className={cn('rounded-md p-0.5', TONE_CLASS[tone])} />
        {label}
      </span>
      <span className="truncate text-[15px] font-bold text-on-surface">{value}</span>
      <span className="text-[11px] text-on-surface-variant">{hint}</span>
    </li>
  )
}

/** Four quick answers: do I owe? did the tenant pay? when is the IPC? until when am I covered? */
export function TeCuidaSummary({ detail, now = new Date() }: { detail: OwnerTeCuidaDetail; now?: Date }) {
  const fees = feesSummary(detail.fees)
  const rent = latestRent(detail.rent)
  const ipc = formatFriendlyDate(detail.contract.nextIpcAdjustmentDate)
  const policyDays = daysUntil(detail.policy.validUntil, now)
  const policyUntil = formatFriendlyDate(detail.policy.validUntil) ?? '—'
  return (
    <ul aria-label="Resumen de tu administración" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      <Tile icon="payments" label="Tus cuotas" value={fees.value} hint={fees.hint} tone={fees.tone} />
      <Tile
        icon="real_estate_agent"
        label="Canon"
        value={rent ? rent.statusLabel : 'Sin registros'}
        hint={rent ? formatPeriodMonth(rent.periodMonth) : 'Aún no empieza el cobro'}
        tone={rent ? rentStatusChip(rent.status).tone : 'neutral'}
      />
      <Tile
        icon="trending_up"
        label="Reajuste IPC"
        value={ipc ?? 'Por definir'}
        hint={ipc ? 'Próximo reajuste del canon' : 'Te avisamos antes de la fecha'}
        tone="info"
      />
      <Tile
        icon="shield_with_house"
        label="Póliza"
        value={policyUntil}
        hint={
          policyDays == null
            ? 'Vigencia de tu póliza'
            : policyDays < 0
              ? 'Venció: habla con tu asesor'
              : policyDays <= 60
                ? `Vence en ${policyDays} ${policyDays === 1 ? 'día' : 'días'}`
                : 'Vigente hasta esa fecha'
        }
        tone={policyDays != null && policyDays < 0 ? 'danger' : policyDays != null && policyDays <= 60 ? 'warning' : 'success'}
      />
    </ul>
  )
}
