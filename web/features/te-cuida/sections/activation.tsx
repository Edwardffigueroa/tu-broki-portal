import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import type { OwnerServiceTrack } from '@/web/features/servicios/types'
import { SectionCard } from './ui'

const STEP_LABEL = { done: 'Listo', current: 'En curso', upcoming: 'Pendiente' } as const

/** Paso a paso of the activation (Decisión → Póliza y contrato → Primera cuota → Activa). */
export function ActivationSteps({
  track,
  parentTitle,
  loading,
}: {
  track: OwnerServiceTrack | null
  parentTitle: string | null
  loading: boolean
}) {
  if (loading) return null
  const steps = track?.steps ?? []
  if (steps.length === 0) return null
  const allDone = steps.every((step) => step.status === 'done')
  const list = (
    <ol className="flex flex-col gap-2">
      {steps.map((step, index) => (
        <li
          key={step.id}
          aria-current={step.status === 'current' ? 'step' : undefined}
          className={cn(
            'flex items-start gap-3 rounded-2xl border p-3',
            step.status === 'current' ? 'border-primary/30 bg-primary-fixed/40' : 'border-indigo-50 bg-[#f1f3f9]',
            step.status === 'upcoming' && 'opacity-75',
          )}
        >
          <span
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-[12px] font-bold',
              step.status === 'done' && 'bg-primary text-white',
              step.status === 'current' && 'bg-primary-container text-white',
              step.status === 'upcoming' && 'bg-[#e6e8ee] text-on-surface-variant',
            )}
          >
            {step.status === 'done' ? <Icon name="check" size={16} /> : index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className={cn('text-[14px] font-bold', step.status === 'current' ? 'text-primary' : 'text-on-surface')}>
                {step.title}
              </p>
              <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                {STEP_LABEL[step.status]}
              </span>
            </div>
            {step.note ? <p className="mt-0.5 text-[12px] text-on-surface-variant">{step.note}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  )
  return (
    <SectionCard
      id="activacion"
      icon="checklist"
      title="Paso a paso de la activación"
      aside={
        parentTitle ? (
          <span className="hidden truncate rounded-full bg-primary-fixed/60 px-2.5 py-1 text-[10px] font-bold text-primary sm:inline">
            Dentro de {parentTitle}
          </span>
        ) : null
      }
    >
      {allDone ? (
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-2xl bg-emerald-50 p-3 text-[13px] font-semibold text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <span className="flex items-center gap-2">
              <Icon name="task_alt" size={18} />
              Activación completa: {steps.length} de {steps.length} pasos
            </span>
            <Icon name="expand_more" size={18} className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-2.5">{list}</div>
        </details>
      ) : (
        list
      )}
    </SectionCard>
  )
}
