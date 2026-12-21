'use client'

import { Controller, useFormContext } from 'react-hook-form'
import { cn } from '@/shared/lib/utils'
import { VISIT_DAYS, VISIT_SLOTS } from '@/web/features/inmuebles/ficha/ficha-options'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

type Schedule = Record<string, string[]>

const ALL_SLOTS = VISIT_SLOTS.map((slot) => slot.value)
const WEEKDAYS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes']
const WEEKEND = ['sabado', 'domingo']

function withDays(current: Schedule, days: string[], slots: string[]): Schedule {
  const next: Schedule = { ...current }
  for (const day of days) next[day] = [...slots]
  return next
}

const SCHEDULE_PRESETS: { label: string; apply: (current: Schedule) => Schedule }[] = [
  { label: 'Lunes a viernes, todo el día', apply: (current) => withDays(current, WEEKDAYS, ALL_SLOTS) },
  { label: 'Lunes a viernes, después de las 5', apply: (current) => withDays(current, WEEKDAYS, ['5_7']) },
  { label: 'Fines de semana', apply: (current) => withDays(current, WEEKEND, ['8_12', '2_5']) },
  {
    label: 'Copiar el lunes a toda la semana',
    apply: (current) => withDays(current, VISIT_DAYS.map((day) => day.value), current.lunes ?? []),
  },
  { label: 'Limpiar', apply: () => Object.fromEntries(VISIT_DAYS.map((day) => [day.value, []])) },
]

export function VisitScheduleGrid() {
  const { control, formState } = useFormContext<FichaValues>()
  const message = formState.errors.visitSchedule?.message
  return (
    <Controller
      name="visitSchedule"
      control={control}
      render={({ field }) => {
        const value = field.value ?? {}
        return (
          <fieldset id="ficha-visitSchedule" className="space-y-3">
            <legend className="text-sm font-medium text-foreground">
              Horarios disponibles para visitas<span className="ml-0.5 text-destructive" aria-hidden="true">*</span>
            </legend>
            <p className="text-xs text-muted-foreground">
              Toca las franjas en las que puedes recibir interesados, o usa un atajo.
            </p>
            <div className="flex flex-wrap gap-2">
              {SCHEDULE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="rounded-full border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/5"
                  onClick={() => field.onChange(preset.apply(value))}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {VISIT_DAYS.map((day) => (
                <div key={day.value} className="grid grid-cols-1 gap-2 rounded-2xl border border-border p-3 sm:grid-cols-[5.5rem_1fr] sm:items-center">
                  <span className="text-sm font-semibold text-foreground">{day.label}</span>
                  <div className="flex flex-wrap gap-2">
                    {VISIT_SLOTS.map((slot) => {
                      const selected = (value[day.value] ?? []).includes(slot.value)
                      return (
                        <button
                          key={slot.value}
                          type="button"
                          aria-pressed={selected}
                          aria-label={`${day.label}, ${slot.label}`}
                          className={cn(
                            'rounded-full border px-2.5 py-1 text-xs',
                            selected ? 'border-primary bg-primary/10 text-foreground' : 'border-border text-muted-foreground'
                          )}
                          onClick={() => {
                            const current = value[day.value] ?? []
                            const next = selected ? current.filter((item) => item !== slot.value) : [...current, slot.value]
                            field.onChange({ ...value, [day.value]: next })
                          }}
                        >
                          {slot.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            {typeof message === 'string' ? <p className="text-xs text-destructive" role="alert">{message}</p> : null}
          </fieldset>
        )
      }}
    />
  )
}
