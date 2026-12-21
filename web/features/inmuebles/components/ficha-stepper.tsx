'use client'

import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { FICHA_STEPS, type FichaStepId } from '@/web/features/inmuebles/ficha/ficha-steps'

/**
 * Pasos como botones: el click cambia de sección al instante, sin validar ni guardar.
 * Check = paso completo; punto ámbar = cambios sin guardar.
 */
export function FichaStepper({
  step,
  complete,
  unsaved = [],
  onSelect,
  className,
}: {
  step: FichaStepId
  complete: Record<FichaStepId, boolean>
  unsaved?: FichaStepId[]
  onSelect: (step: FichaStepId) => void
  className?: string
}) {
  return (
    <nav aria-label="Secciones de la ficha" className={cn('-mx-1 overflow-x-auto px-1 pb-2', className)}>
      <ol className="flex gap-2 py-1.5 sm:grid sm:grid-cols-6">
        {FICHA_STEPS.map((item, index) => {
          const current = item.id === step
          const done = complete[item.id]
          const dirty = unsaved.includes(item.id)
          const status = [done ? 'completo' : 'pendiente', dirty ? 'con cambios sin guardar' : null]
            .filter(Boolean)
            .join(', ')
          return (
            <li key={item.id} className="shrink-0 sm:min-w-0">
              <button
                type="button"
                aria-current={current ? 'step' : undefined}
                aria-label={`${index + 1}. ${item.label} (${status})`}
                onClick={() => onSelect(item.id)}
                className={cn(
                  'group relative flex h-11 w-full cursor-pointer items-center gap-2 rounded-2xl border px-3 text-left transition-all',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]',
                  current
                    ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                    : 'border-border bg-card text-foreground hover:-translate-y-px hover:border-primary/60 hover:bg-primary/5 hover:shadow-sm'
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                    current && 'bg-primary-foreground/20 text-primary-foreground',
                    !current && done && 'bg-primary/15 text-primary',
                    !current && !done && 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'
                  )}
                  aria-hidden="true"
                >
                  {done && !current ? <Icon name="check" size={14} /> : index + 1}
                </span>
                <span className="truncate text-[12px] font-semibold">{item.label}</span>
                {dirty ? (
                  <span
                    className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-amber-500"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
