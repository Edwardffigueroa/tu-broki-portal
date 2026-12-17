'use client'

import { Controller, useFormContext } from 'react-hook-form'
import { cn } from '@/shared/lib/utils'
import { VISIT_DAYS, VISIT_SLOTS } from '@/web/features/inmuebles/ficha/ficha-options'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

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
          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-foreground">Horarios disponibles para visitas</legend>
            <p className="text-xs text-muted-foreground">Selecciona los espacios en los que puedes recibir interesados.</p>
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
            {typeof message === 'string' ? <p className="text-xs text-destructive">{message}</p> : null}
          </fieldset>
        )
      }}
    />
  )
}
