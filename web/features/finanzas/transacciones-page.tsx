'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Icon } from '@/shared/components/ui/icon'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { cn, formatCurrencyCop } from '@/shared/lib/utils'
import { FinanzasMobileNav } from '@/web/features/finanzas/finanzas-mobile-nav'
import {
  MOCK_TRANSACTIONS,
  txStatusLabel,
  txStatusTone,
  type MockTransaction,
  type TxStatus,
} from '@/web/features/finanzas/mock-data'

const FILTERS: { id: 'todas' | TxStatus; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'pagada', label: 'Pagadas' },
  { id: 'pendiente', label: 'Pendientes' },
  { id: 'programada', label: 'Próximos' },
  { id: 'fallida', label: 'Fallidas' },
]

function formatDate(iso?: string) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00`))
}

export function TransaccionesPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('todas')
  const [selected, setSelected] = useState<MockTransaction | null>(null)

  const filtered = useMemo(() => {
    const list =
      filter === 'todas' ? MOCK_TRANSACTIONS : MOCK_TRANSACTIONS.filter((t) => t.status === filter)
    return [...list].sort((a, b) => {
      const da = a.paidAt ?? a.dueAt ?? ''
      const db = b.paidAt ?? b.dueAt ?? ''
      return db.localeCompare(da)
    })
  }, [filter])

  const pendingTotal = MOCK_TRANSACTIONS.filter((t) => t.status === 'pendiente').reduce(
    (s, t) => s + t.amount,
    0
  )
  const upcoming = MOCK_TRANSACTIONS.filter((t) => t.status === 'programada')
  const paidCount = MOCK_TRANSACTIONS.filter((t) => t.status === 'pagada').length

  return (
    <div className="flex w-full flex-col gap-5">
      <FinanzasMobileNav />

      <header className="flex flex-col gap-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">Mock · Finanzas</p>
        <h1 className="text-[24px] font-extrabold tracking-tight text-on-surface">
          Mis Transacciones
        </h1>
        <p className="max-w-xl text-[14px] text-on-surface-variant">
          Pagos hechos, pendientes y próximos débitos de suscripciones. Abre cada una para ver el
          detalle y la factura.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryTile
          icon="payments"
          label="Pagadas"
          value={`${paidCount}`}
          hint="historial con factura"
        />
        <SummaryTile
          icon="schedule"
          label="Pendientes"
          value={formatCurrencyCop(pendingTotal)}
          hint="por confirmar"
          tone="amber"
        />
        <SummaryTile
          icon="event_upcoming"
          label="Próximos"
          value={`${upcoming.length}`}
          hint="suscripciones"
        />
      </div>

      {upcoming.length > 0 ? (
        <section className="rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
          <div className="mb-3 flex items-center gap-2">
            <Icon name="subscriptions" className="text-primary" size={20} />
            <h2 className="text-[15px] font-bold text-on-surface">Próximos pagos (suscripciones)</h2>
          </div>
          <ul className="flex flex-col gap-2">
            {upcoming.map((tx) => (
              <li
                key={tx.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/70 px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-on-surface">{tx.concept}</p>
                  <p className="truncate text-[11px] text-on-surface-variant">
                    {tx.propertyLabel} · vence {formatDate(tx.dueAt)}
                  </p>
                </div>
                <span className="shrink-0 text-[13px] font-bold text-primary">
                  {formatCurrencyCop(tx.amount)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold motion-press transition-colors',
              filter === f.id
                ? 'bg-primary text-white'
                : 'bg-white text-on-surface-variant shadow-sm hover:text-on-surface'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-3">
        {filtered.map((tx) => (
          <li key={tx.id}>
            <button
              type="button"
              onClick={() => setSelected(tx)}
              className="motion-press flex w-full flex-col gap-2 rounded-2xl bg-white p-4 text-left shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)] transition hover:shadow-[0_12px_28px_-8px_rgba(79,70,229,0.1)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold text-on-surface">{tx.concept}</p>
                  <p className="truncate text-[12px] text-on-surface-variant">{tx.propertyLabel}</p>
                </div>
                <span
                  className={cn(
                    'inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold',
                    txStatusTone(tx.status)
                  )}
                >
                  {txStatusLabel(tx.status)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-on-surface-variant">
                  {tx.paidAt
                    ? `Pagado ${formatDate(tx.paidAt)}`
                    : `Vence ${formatDate(tx.dueAt)}`}
                  {tx.invoiceNumber ? ` · ${tx.invoiceNumber}` : ''}
                </span>
                <span className="text-[15px] font-extrabold text-on-surface">
                  {formatCurrencyCop(tx.amount)}
                </span>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md rounded-3xl border-0 p-0 sm:max-w-md">
          {selected ? (
            <TransactionDetail
              tx={selected}
              onClose={() => setSelected(null)}
              onInvoice={() => {
                toast.success(
                  selected.invoiceNumber
                    ? `Factura ${selected.invoiceNumber} (mock) lista para descargar`
                    : 'Esta transacción aún no tiene factura'
                )
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SummaryTile({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: string
  label: string
  value: string
  hint: string
  tone?: 'amber'
}) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
      <div className="mb-2 flex items-center gap-2 text-on-surface-variant">
        <Icon name={icon} size={18} className={tone === 'amber' ? 'text-amber-600' : 'text-primary'} />
        <span className="text-[11px] font-bold uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-[20px] font-extrabold tracking-tight text-on-surface">{value}</p>
      <p className="text-[11px] text-on-surface-variant">{hint}</p>
    </div>
  )
}

function TransactionDetail({
  tx,
  onClose,
  onInvoice,
}: {
  tx: MockTransaction
  onClose: () => void
  onInvoice: () => void
}) {
  return (
    <div className="p-6">
      <DialogHeader className="mb-4 text-left">
        <DialogTitle className="text-[18px] font-extrabold">{tx.concept}</DialogTitle>
        <DialogDescription className="text-[13px] text-on-surface-variant">
          {tx.propertyLabel}
        </DialogDescription>
      </DialogHeader>

      <div className="mb-4 flex items-center justify-between rounded-2xl bg-muted/80 px-4 py-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
            Monto
          </p>
          <p className="text-[22px] font-extrabold text-on-surface">{formatCurrencyCop(tx.amount)}</p>
        </div>
        <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', txStatusTone(tx.status))}>
          {txStatusLabel(tx.status)}
        </span>
      </div>

      <dl className="mb-5 space-y-3 text-[13px]">
        <DetailRow label="Fecha de pago" value={formatDate(tx.paidAt)} />
        <DetailRow label="Fecha de vencimiento" value={formatDate(tx.dueAt)} />
        <DetailRow label="Medio" value={tx.method ?? '—'} />
        <DetailRow label="Factura" value={tx.invoiceNumber ?? 'Sin factura aún'} />
        {tx.notes ? <DetailRow label="Nota" value={tx.notes} /> : null}
      </dl>

      <div className="flex flex-col gap-2">
        <BrandButton
          type="button"
          fullWidth
          onClick={onInvoice}
          disabled={!tx.invoiceNumber}
          className="inline-flex items-center justify-center gap-2"
        >
          <Icon name="download" size={18} />
          Ver / descargar factura
        </BrandButton>
        <BrandButton type="button" variant="ghost" fullWidth onClick={onClose}>
          Cerrar
        </BrandButton>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-muted pb-2 last:border-0">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className="max-w-[60%] text-right font-semibold text-on-surface">{value}</dd>
    </div>
  )
}
