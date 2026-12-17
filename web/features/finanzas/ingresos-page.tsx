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
  MOCK_FINANCE_PROPERTIES,
  MOCK_INCOME_PROJECTION,
  MOCK_INCOMES,
  type MockIncome,
} from '@/web/features/finanzas/mock-data'

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00`))
}

export function IngresosPage() {
  const [propertyId, setPropertyId] = useState<string>('all')
  const [selected, setSelected] = useState<MockIncome | null>(null)

  const filtered = useMemo(() => {
    const list =
      propertyId === 'all'
        ? MOCK_INCOMES
        : MOCK_INCOMES.filter((i) => i.propertyId === propertyId)
    return [...list].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
  }, [propertyId])

  const totalCanon = filtered.filter((i) => i.type === 'canon').reduce((s, i) => s + i.amount, 0)
  const totalVenta = filtered.filter((i) => i.type === 'venta').reduce((s, i) => s + i.amount, 0)
  const maxProjection = Math.max(...MOCK_INCOME_PROJECTION.map((p) => p.amount), 1)

  return (
    <div className="flex w-full flex-col gap-5">
      <FinanzasMobileNav />

      <header className="flex flex-col gap-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">Mock · Finanzas</p>
        <h1 className="text-[24px] font-extrabold tracking-tight text-on-surface">Mis Ingresos</h1>
        <p className="max-w-xl text-[14px] text-on-surface-variant">
          Cánones y pagos por venta asociados a tus inmuebles. Filtra por inmueble y abre el detalle
          con comprobante y contrato.
        </p>
      </header>

      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        <FilterChip
          active={propertyId === 'all'}
          label="Todos"
          onClick={() => setPropertyId('all')}
        />
        {MOCK_FINANCE_PROPERTIES.map((p) => (
          <FilterChip
            key={p.id}
            active={propertyId === p.id}
            label={p.label}
            onClick={() => setPropertyId(p.id)}
          />
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
            Canon (filtro)
          </p>
          <p className="mt-1 text-[22px] font-extrabold text-on-surface">
            {formatCurrencyCop(totalCanon)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
            Venta (filtro)
          </p>
          <p className="mt-1 text-[22px] font-extrabold text-on-surface">
            {formatCurrencyCop(totalVenta)}
          </p>
        </div>
      </div>

      <section className="rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-on-surface">Proyección de cánones</h2>
            <p className="text-[12px] text-on-surface-variant">
              Estimado mock a 6 meses (IPC / reajuste ilustrativo).
            </p>
          </div>
          <Icon name="insights" className="text-primary" size={22} />
        </div>
        <div className="flex h-40 items-end gap-2">
          {MOCK_INCOME_PROJECTION.map((bar) => {
            const heightPct = Math.max(18, Math.round((bar.amount / maxProjection) * 100))
            return (
              <div key={bar.month} className="flex h-full min-w-0 flex-1 flex-col items-center">
                <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="max-w-full truncate text-[9px] font-semibold text-on-surface-variant">
                    {(bar.amount / 1_000_000).toFixed(1)}M
                  </span>
                  <div
                    className="w-full max-w-[48px] rounded-t-lg bg-gradient-to-t from-primary to-secondary-container"
                    style={{ height: `${heightPct}%` }}
                    title={formatCurrencyCop(bar.amount)}
                  />
                </div>
                <span className="mt-1.5 text-[11px] font-bold text-on-surface">{bar.month}</span>
              </div>
            )
          })}
        </div>
      </section>

      <ul className="flex flex-col gap-3">
        {filtered.map((income) => (
          <li key={income.id}>
            <button
              type="button"
              onClick={() => setSelected(income)}
              className="motion-press flex w-full flex-col gap-2 rounded-2xl bg-white p-4 text-left shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)] transition hover:shadow-[0_12px_28px_-8px_rgba(79,70,229,0.1)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold text-on-surface">
                    {income.type === 'canon' ? 'Canon de arriendo' : 'Pago por venta'}
                  </p>
                  <p className="truncate text-[12px] text-on-surface-variant">
                    {income.propertyLabel} · {income.contractRef}
                  </p>
                </div>
                <span
                  className={cn(
                    'inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold',
                    income.type === 'canon'
                      ? 'bg-primary-fixed text-primary'
                      : 'bg-secondary-fixed text-secondary'
                  )}
                >
                  {income.type === 'canon' ? 'Canon' : 'Venta'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[12px] text-on-surface-variant">
                  {income.payerName} · {formatDate(income.receivedAt)}
                </span>
                <span className="text-[15px] font-extrabold text-emerald-700">
                  +{formatCurrencyCop(income.amount)}
                </span>
              </div>
            </button>
          </li>
        ))}
        {filtered.length === 0 ? (
          <li className="rounded-2xl bg-white p-8 text-center text-[14px] text-on-surface-variant shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
            No hay ingresos mock para este inmueble.
          </li>
        ) : null}
      </ul>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md rounded-3xl border-0 p-0 sm:max-w-md">
          {selected ? (
            <IncomeDetail
              income={selected}
              onClose={() => setSelected(null)}
              onProof={() =>
                toast.success(`Comprobante mock: ${selected.proofLabel}`)
              }
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold motion-press transition-colors',
        active
          ? 'bg-primary text-white'
          : 'bg-white text-on-surface-variant shadow-sm hover:text-on-surface'
      )}
    >
      {label}
    </button>
  )
}

function IncomeDetail({
  income,
  onClose,
  onProof,
}: {
  income: MockIncome
  onClose: () => void
  onProof: () => void
}) {
  return (
    <div className="p-6">
      <DialogHeader className="mb-4 text-left">
        <DialogTitle className="text-[18px] font-extrabold">
          {income.type === 'canon' ? 'Ingreso por canon' : 'Ingreso por venta'}
        </DialogTitle>
        <DialogDescription className="text-[13px] text-on-surface-variant">
          {income.propertyLabel}
        </DialogDescription>
      </DialogHeader>

      <div className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Recibido</p>
        <p className="text-[22px] font-extrabold text-emerald-800">
          {formatCurrencyCop(income.amount)}
        </p>
        <p className="text-[12px] text-emerald-700/80">{formatDate(income.receivedAt)}</p>
      </div>

      <dl className="mb-5 space-y-3 text-[13px]">
        <Row label="Quién pagó" value={income.payerName} />
        <Row label="Documento" value={income.payerId} />
        <Row label="Contrato" value={income.contractRef} />
        <Row label="Inmueble" value={income.propertyLabel} />
        <Row label="Comprobante" value={income.proofLabel} />
        {income.notes ? <Row label="Nota" value={income.notes} /> : null}
      </dl>

      <div className="flex flex-col gap-2">
        <BrandButton
          type="button"
          fullWidth
          onClick={onProof}
          className="inline-flex items-center justify-center gap-2"
        >
          <Icon name="description" size={18} />
          Ver comprobante
        </BrandButton>
        <BrandButton type="button" variant="ghost" fullWidth onClick={onClose}>
          Cerrar
        </BrandButton>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-muted pb-2 last:border-0">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className="max-w-[60%] text-right font-semibold text-on-surface">{value}</dd>
    </div>
  )
}
