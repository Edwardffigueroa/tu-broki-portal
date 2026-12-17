'use client'

import type { ReactNode } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { FormInputField } from '@/shared/components/form'
import { Label } from '@/shared/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { cn } from '@/shared/lib/utils'
import type { FichaOption } from '@/web/features/inmuebles/ficha/ficha-options'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'
import { softInput, softLabel, softSelect } from '@/web/features/inmuebles/lib/soft-form-styles'

type TextName = {
  [K in keyof FichaValues]: FichaValues[K] extends string ? K : never
}[keyof FichaValues]

type ChipName = 'amenities' | 'propertyFeatures' | 'petsRules' | 'includedServices' | 'showingPerson'
type CheckName = 'adminIncluded' | 'publicServicesIncluded'

export type FichaField =
  | { kind: 'text' | 'area' | 'date'; name: TextName; label: string; placeholder?: string; inputMode?: 'decimal' | 'numeric' | 'email' | 'tel' | 'url' }
  | { kind: 'select'; name: TextName; label: string; options: FichaOption[]; placeholder?: string }
  | { kind: 'chips'; name: ChipName; label: string; options: FichaOption[]; mode?: 'single' | 'multi' }
  | { kind: 'check'; name: CheckName; label: string }

function FieldError({ name }: { name: keyof FichaValues }) {
  const { formState } = useFormContext<FichaValues>()
  const message = formState.errors[name]?.message
  if (!message || typeof message !== 'string') return null
  return (
    <p className="text-xs text-destructive" role="alert">
      {message}
    </p>
  )
}

function shell(children: ReactNode, className?: string) {
  return <div className={cn('space-y-2', className)}>{children}</div>
}

export function FichaFields({ fields }: { fields: FichaField[] }) {
  const { control } = useFormContext<FichaValues>()
  return (
    <div className="space-y-4">
      {fields.map((field) => {
        if (field.kind === 'chips') {
          return (
            <Controller
              key={field.name}
              name={field.name}
              control={control}
              render={({ field: rhf }) => {
                const current = Array.isArray(rhf.value) ? rhf.value : []
                return shell(
                  <>
                    <Label className={softLabel}>{field.label}</Label>
                    <div className="flex flex-wrap gap-2" role="group" aria-label={field.label}>
                      {field.options.map((option) => {
                        const on = current.includes(option.value)
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={on}
                            className={cn(
                              'rounded-full border px-3 py-1.5 text-left text-sm',
                              on ? 'border-primary bg-primary/10 text-foreground' : 'border-border bg-background text-muted-foreground'
                            )}
                            onClick={() => {
                              if (field.mode === 'single') {
                                rhf.onChange(on ? [] : [option.value])
                                return
                              }
                              rhf.onChange(on ? current.filter((item) => item !== option.value) : [...current, option.value])
                            }}
                          >
                            {option.label}
                          </button>
                        )
                      })}
                    </div>
                    <FieldError name={field.name} />
                  </>
                )
              }}
            />
          )
        }
        if (field.kind === 'check') {
          return (
            <Controller
              key={field.name}
              name={field.name}
              control={control}
              render={({ field: rhf }) => (
                <label className="flex items-start gap-3 text-sm text-foreground">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4"
                    checked={Boolean(rhf.value)}
                    onChange={(event) => rhf.onChange(event.target.checked)}
                  />
                  <span>{field.label}</span>
                </label>
              )}
            />
          )
        }
        if (field.kind === 'select') {
          return (
            <Controller
              key={field.name}
              name={field.name}
              control={control}
              render={({ field: rhf }) =>
                shell(
                  <>
                    <Label htmlFor={field.name} className={softLabel}>
                      {field.label}
                    </Label>
                    <Select value={rhf.value ? String(rhf.value) : undefined} onValueChange={rhf.onChange}>
                      <SelectTrigger id={field.name} className={cn(softSelect, 'w-full')} aria-label={field.label}>
                        <SelectValue placeholder={field.placeholder ?? 'Elige una opción'} />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError name={field.name} />
                  </>
                )
              }
            />
          )
        }
        if (field.kind === 'area') {
          return (
            <Controller
              key={field.name}
              name={field.name}
              control={control}
              render={({ field: rhf }) =>
                shell(
                  <>
                    <Label htmlFor={field.name} className={softLabel}>
                      {field.label}
                    </Label>
                    <textarea
                      id={field.name}
                      rows={4}
                      placeholder={field.placeholder}
                      className="w-full rounded-2xl border-0 bg-muted/80 px-4 py-3 text-[15px] font-semibold text-on-surface shadow-none outline-none placeholder:font-medium placeholder:text-on-surface-variant/55 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20"
                      value={String(rhf.value ?? '')}
                      onChange={(event) => rhf.onChange(event.target.value)}
                    />
                    <FieldError name={field.name} />
                  </>
                )
              }
            />
          )
        }
        return (
          <FormInputField<FichaValues>
            key={field.name}
            name={field.name}
            label={field.label}
            placeholder={field.placeholder}
            type={field.kind === 'date' ? 'date' : field.inputMode === 'email' ? 'email' : 'text'}
            inputMode={field.kind === 'date' ? undefined : field.inputMode}
            className={softInput}
            labelClassName={softLabel}
          />
        )
      })}
    </div>
  )
}
