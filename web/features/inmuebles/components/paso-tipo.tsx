'use client'

import { Controller, useFormContext } from 'react-hook-form'
import { PROPERTY_TYPES } from '@/shared/lib/property-catalog-options'
import { cn } from '@/shared/lib/utils'
import { Icon } from '@/shared/components/ui/icon'
import { PROPERTY_TYPE_ICONS } from '@/web/features/inmuebles/lib/soft-form-styles'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

export function PasoTipo() {
  const { control, formState } = useFormContext<FichaValues>()
  const message = formState.errors.propertyType?.message
  return (
    <Controller
      name="propertyType"
      control={control}
      render={({ field }) => (
        <fieldset id="ficha-propertyType" className="space-y-3">
          <legend className="text-sm font-medium text-foreground">Tipo de inmueble</legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tipo de inmueble">
            {PROPERTY_TYPES.map((option) => {
              const selected = field.value === option.value
              return (
                <label
                  key={option.value}
                  className={cn(
                    'flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2 text-sm',
                    selected ? 'border-primary bg-primary/10' : 'border-border'
                  )}
                >
                  <input
                    type="radio"
                    className="sr-only"
                    name="propertyType"
                    value={option.value}
                    checked={selected}
                    onChange={() => field.onChange(option.value)}
                  />
                  <Icon name={PROPERTY_TYPE_ICONS[option.value] ?? 'category'} size={18} />
                  <span>{option.label}</span>
                </label>
              )
            })}
          </div>
          {typeof message === 'string' ? <p className="text-xs text-destructive">{message}</p> : null}
          <p className="text-xs text-muted-foreground">Esto queda en arriendo. Tú eliges el tipo.</p>
        </fieldset>
      )}
    />
  )
}
