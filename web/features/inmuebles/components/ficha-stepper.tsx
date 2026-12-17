'use client'

import { cn } from '@/shared/lib/utils'
import { FICHA_STEPS, type FichaStepId } from '@/web/features/inmuebles/ficha/ficha-steps'

/** Stepper a medida: el click cambia de paso sin validar. Tabs de shadcn no dibuja la línea numerada. */
export function FichaStepper({
  step,
  complete,
  onSelect,
  className,
}: {
  step: FichaStepId
  complete: Record<FichaStepId, boolean>
  onSelect: (step: FichaStepId) => void
  className?: string
}) {
  return (
    <nav aria-label="Pasos de la ficha" className={cn('overflow-x-auto pb-2', className)}>
      <ol className="flex min-w-[34rem] items-start justify-between gap-2">
        {FICHA_STEPS.map((item, index) => {
          const current = item.id === step
          return (
            <li key={item.id} className="min-w-0 flex-1">
              <button
                type="button"
                aria-current={current ? 'step' : undefined}
                onClick={() => onSelect(item.id)}
                className="flex w-full flex-col items-center gap-1 rounded-xl px-1 py-1 text-center focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold',
                    current && 'bg-primary text-primary-foreground',
                    !current && complete[item.id] && 'bg-primary/15 text-primary',
                    !current && !complete[item.id] && 'bg-muted text-muted-foreground'
                  )}
                >
                  {index + 1}
                </span>
                <span className={cn('text-[11px] font-semibold', current ? 'text-foreground' : 'text-muted-foreground')}>
                  {item.label}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
