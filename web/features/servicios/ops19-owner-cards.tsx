'use client'

import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import type { OwnerApplicantsSummary, OwnerContractView, OwnerPolicyTenant } from './types'

const CARD = 'rounded-3xl border border-indigo-50 bg-white p-5 shadow-[0_10px_25px_-10px_rgba(0,0,0,0.06)]'

/** ops-19: «En atención a interesados» — counts by status, never the hidden ones. */
export function ApplicantsSummaryCard({ summary }: { summary: OwnerApplicantsSummary }) {
  return (
    <section aria-label="Tus interesados" className={CARD}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-[17px] font-bold text-on-surface">Tus interesados</h3>
        <span className="rounded-full bg-primary-fixed px-2.5 py-1 text-[11px] font-bold text-primary">
          {summary.total} {summary.total === 1 ? 'interesado' : 'interesados'}
        </span>
      </div>
      {summary.byStatus.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {summary.byStatus.map((row) => (
            <li key={row.status} className="flex items-center justify-between rounded-2xl bg-[#f1f3f9]/70 px-3 py-2">
              <span className="text-[14px] text-on-surface">{row.label}</span>
              <span className="text-[14px] font-bold text-on-surface">{row.count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[14px] text-on-surface-variant">
          Aún no tienes interesados en esta etapa. Apenas alguien escriba, lo verás aquí.
        </p>
      )}
      {summary.contacting ? (
        <p className="mt-3 flex items-center gap-1.5 text-[12px] text-on-surface-variant">
          <Icon name="support_agent" size={16} className="text-primary" />
          Estamos contactando a más interesados por ti.
        </p>
      ) : null}
    </section>
  )
}

/** ops-19: «Contrato y firma» with the insurer or with TuBroki. */
export function ContractProgressCard({ view }: { view: OwnerContractView }) {
  return (
    <section aria-label="Contrato y firma" className={CARD}>
      <h3 className="mb-3 text-[17px] font-bold text-on-surface">Contrato y firma</h3>
      {view.kind === 'pending' ? (
        <p className="text-[14px] text-on-surface-variant">
          Ya elegiste a tu inquilino. Tu asesor está definiendo cómo se hará el contrato y te avisa apenas arranque.
        </p>
      ) : null}
      {view.kind === 'insurer' ? (
        <div className="space-y-2">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-on-surface-variant">
            Con la aseguradora{view.tenantName ? ` · ${view.tenantName}` : ''}
          </p>
          <p className={cn('text-[15px] font-semibold', view.done ? 'text-primary' : 'text-on-surface')}>{view.nextStep}</p>
          <p className="text-[12px] text-on-surface-variant">
            La aseguradora prepara y envía el contrato a firma. Aquí ves en qué va.
          </p>
        </div>
      ) : null}
      {view.kind === 'tubroki' ? (
        <ol className="flex flex-col gap-2">
          {view.steps.map((step) => (
            <li key={step.key} className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                  step.done ? 'bg-primary text-white' : 'border border-indigo-100 bg-white text-on-surface-variant',
                )}
              >
                <Icon name={step.done ? 'check' : 'radio_button_unchecked'} size={14} />
              </span>
              <span className={cn('text-[14px]', step.done ? 'font-semibold text-on-surface' : 'text-on-surface-variant')}>
                {step.label}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  )
}

/** ops-19: tenants inside the policy request, each with their insurer phase. */
export function PolicyTenantsList({ tenants }: { tenants: readonly OwnerPolicyTenant[] }) {
  if (tenants.length === 0) return null
  return (
    <ul aria-label="Inquilinos en la solicitud" className="mt-1 flex flex-col gap-1">
      {tenants.map((tenant, index) => (
        <li key={`${tenant.name}-${index}`} className="flex items-center justify-between gap-2 rounded-xl bg-white px-2.5 py-1.5">
          <span className="truncate text-[12px] font-semibold text-on-surface">{tenant.name}</span>
          <span className="shrink-0 text-[11px] text-on-surface-variant">{tenant.phaseLabel}</span>
        </li>
      ))}
    </ul>
  )
}
