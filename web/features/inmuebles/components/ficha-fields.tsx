'use client'

import type { ReactNode } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { Icon } from '@/shared/components/ui/icon'
import { Input } from '@/shared/components/ui/input'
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
import {
  formatCopInput,
  formatPhoneInput,
  normalizeOfficialId,
  normalizeUrlInput,
  sanitizeDecimalInput,
  sanitizeIntInput,
} from '@/web/features/inmuebles/ficha/ficha-input'
import { softInput, softLabel, softSelect } from '@/web/features/inmuebles/lib/soft-form-styles'

type TextName = {
  [K in keyof FichaValues]: FichaValues[K] extends string ? K : never
}[keyof FichaValues]

type ChipName = 'amenities' | 'propertyFeatures' | 'petsRules' | 'includedServices' | 'showingPerson'
type CheckName = 'adminIncluded' | 'publicServicesIncluded'

type Common = { label: string; hint?: string; required?: boolean }

export type FichaField =
  | (Common & {
      kind: 'text'
      name: TextName
      placeholder?: string
      maxLength?: number
      /** Mask while typing / clean up on blur. */
      format?: 'phone' | 'url' | 'email' | 'officialId' | 'name' | 'document'
    })
  | (Common & { kind: 'area'; name: TextName; placeholder?: string; maxLength: number })
  | (Common & { kind: 'date'; name: TextName; min?: string; max?: string; quick?: { label: string; value: string }[] })
  | (Common & { kind: 'money'; name: TextName; placeholder?: string })
  | (Common & { kind: 'decimal'; name: TextName; placeholder?: string; suffix?: string })
  | (Common & {
      kind: 'count'
      name: TextName
      min: number
      max: number
      placeholder?: string
      suffix?: string
      quick?: FichaOption[]
    })
  | (Common & { kind: 'select'; name: TextName; options: FichaOption[]; placeholder?: string })
  | (Common & { kind: 'choice'; name: TextName; options: FichaOption[]; clearable?: boolean })
  | (Common & { kind: 'chips'; name: ChipName; options: FichaOption[]; mode?: 'single' | 'multi' })
  | (Common & { kind: 'check'; name: CheckName })

export function fieldDomId(name: string) {
  return `ficha-${name}`
}

function FieldLabel({ field, htmlFor }: { field: FichaField; htmlFor?: string }) {
  return (
    <Label htmlFor={htmlFor} className={softLabel}>
      {field.label}
      {field.required ? (
        <span className="ml-0.5 text-destructive" aria-hidden="true">
          *
        </span>
      ) : null}
    </Label>
  )
}

function FieldFoot({ field, error, counter }: { field: FichaField; error?: string; counter?: ReactNode }) {
  const id = fieldDomId(field.name)
  if (!error && !field.hint && !counter) return null
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="space-y-1">
        {field.hint ? (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {field.hint}
          </p>
        ) : null}
        {error ? (
          <p id={`${id}-error`} className="text-xs text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      {counter}
    </div>
  )
}

function describedBy(field: FichaField, error?: string) {
  const id = fieldDomId(field.name)
  const ids = [field.hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
}

function maskFor(format: Extract<FichaField, { kind: 'text' }>['format'], raw: string) {
  if (format === 'phone') return formatPhoneInput(raw)
  return raw
}

function cleanOnBlur(format: Extract<FichaField, { kind: 'text' }>['format'], raw: string) {
  if (format === 'url') return normalizeUrlInput(raw)
  if (format === 'email') return raw.trim().toLowerCase()
  if (format === 'officialId') return normalizeOfficialId(raw)
  if (format === 'name') return raw.replace(/\s+/g, ' ').trim()
  if (format === 'document') return raw.replace(/[\s.]/g, '').toUpperCase()
  return raw.trim()
}

const inputModeFor: Record<string, 'tel' | 'url' | 'email' | 'text'> = {
  phone: 'tel',
  url: 'url',
  email: 'email',
}

const autoCompleteFor: Record<string, string> = {
  phone: 'tel-national',
  email: 'email',
}

const errorRing = 'ring-2 ring-destructive/40 focus-visible:ring-destructive/40'

function chipClass(on: boolean) {
  return cn(
    'min-h-10 rounded-full border px-3.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
    on ? 'border-primary bg-primary/10 font-semibold text-foreground' : 'border-border bg-background text-muted-foreground hover:border-primary/50'
  )
}

function FieldControl({ field }: { field: FichaField }) {
  const { control } = useFormContext<FichaValues>()
  const id = fieldDomId(field.name)

  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: rhf, fieldState }) => {
        const error = typeof fieldState.error?.message === 'string' ? fieldState.error.message : undefined
        const invalid = Boolean(error)
        const text = typeof rhf.value === 'string' ? rhf.value : ''

        if (field.kind === 'chips') {
          const current = Array.isArray(rhf.value) ? (rhf.value as string[]) : []
          return (
            <fieldset id={id} className="space-y-2" aria-describedby={describedBy(field, error)}>
              <legend className={cn(softLabel, 'mb-2')}>
                {field.label}
                {field.required ? <span className="ml-0.5 text-destructive">*</span> : null}
              </legend>
              <div className="flex flex-wrap gap-2">
                {field.options.map((option) => {
                  const on = current.includes(option.value)
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={on}
                      className={chipClass(on)}
                      onClick={() => {
                        if (field.mode === 'single') rhf.onChange(on ? [] : [option.value])
                        else rhf.onChange(on ? current.filter((item) => item !== option.value) : [...current, option.value])
                      }}
                    >
                      {on ? <Icon name="check" size={14} className="mr-1 inline align-[-2px]" /> : null}
                      {option.label}
                    </button>
                  )
                })}
              </div>
              <FieldFoot field={field} error={error} />
            </fieldset>
          )
        }

        if (field.kind === 'choice') {
          return (
            <fieldset id={id} className="space-y-2" aria-describedby={describedBy(field, error)}>
              <legend className={cn(softLabel, 'mb-2')}>
                {field.label}
                {field.required ? <span className="ml-0.5 text-destructive">*</span> : null}
              </legend>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={field.label}>
                {field.options.map((option) => {
                  const on = text === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={chipClass(on)}
                      onClick={() => rhf.onChange(on && field.clearable !== false ? '' : option.value)}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
              <FieldFoot field={field} error={error} />
            </fieldset>
          )
        }

        if (field.kind === 'check') {
          return (
            <label id={id} className="flex cursor-pointer items-start gap-3 rounded-2xl bg-muted/50 px-3.5 py-3 text-sm text-foreground">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-primary"
                checked={Boolean(rhf.value)}
                onChange={(event) => rhf.onChange(event.target.checked)}
              />
              <span>{field.label}</span>
            </label>
          )
        }

        if (field.kind === 'select') {
          const known = field.options.some((option) => option.value === text)
          const options = text && !known ? [...field.options, { value: text, label: text }] : field.options
          return (
            <div id={id} className="space-y-2">
              <FieldLabel field={field} htmlFor={`${id}-input`} />
              <Select value={text || undefined} onValueChange={rhf.onChange}>
                <SelectTrigger
                  id={`${id}-input`}
                  className={cn(softSelect, 'w-full', invalid && errorRing)}
                  aria-invalid={invalid}
                  aria-describedby={describedBy(field, error)}
                >
                  <SelectValue placeholder={field.placeholder ?? 'Elige una opción'} />
                </SelectTrigger>
                <SelectContent>
                  {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldFoot field={field} error={error} />
            </div>
          )
        }

        if (field.kind === 'area') {
          const length = text.length
          return (
            <div id={id} className="space-y-2">
              <FieldLabel field={field} htmlFor={`${id}-input`} />
              <textarea
                id={`${id}-input`}
                rows={4}
                maxLength={field.maxLength}
                placeholder={field.placeholder}
                aria-invalid={invalid}
                aria-describedby={describedBy(field, error)}
                className={cn(
                  'w-full rounded-2xl border-0 bg-muted/80 px-4 py-3 text-[15px] font-semibold text-on-surface shadow-none outline-none placeholder:font-medium placeholder:text-on-surface-variant/55 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20',
                  invalid && errorRing
                )}
                value={text}
                onChange={(event) => rhf.onChange(event.target.value)}
                onBlur={rhf.onBlur}
              />
              <FieldFoot
                field={field}
                error={error}
                counter={
                  <span
                    className={cn(
                      'shrink-0 text-[11px] tabular-nums text-muted-foreground',
                      length > field.maxLength * 0.9 && 'text-amber-600'
                    )}
                  >
                    {length.toLocaleString('es-CO')}/{field.maxLength.toLocaleString('es-CO')}
                  </span>
                }
              />
            </div>
          )
        }

        if (field.kind === 'count') {
          const parsed = text === '' ? null : Number(text)
          const step = (delta: number) => {
            const base = parsed ?? (delta > 0 ? field.min - 1 : field.min)
            const next = Math.min(field.max, Math.max(field.min, base + delta))
            rhf.onChange(String(next))
          }
          return (
            <div id={id} className="space-y-2">
              <FieldLabel field={field} htmlFor={`${id}-input`} />
              <div className={cn('flex h-12 items-center rounded-2xl bg-muted/80', invalid && errorRing)}>
                <button
                  type="button"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-l-2xl text-primary disabled:text-muted-foreground/50"
                  aria-label={`Restar en ${field.label}`}
                  disabled={parsed == null || parsed <= field.min}
                  onClick={() => step(-1)}
                >
                  <Icon name="remove" size={20} />
                </button>
                <input
                  id={`${id}-input`}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={field.placeholder ?? '—'}
                  aria-invalid={invalid}
                  aria-describedby={describedBy(field, error)}
                  className="h-12 w-full min-w-0 bg-transparent text-center text-[15px] font-semibold text-on-surface outline-none placeholder:text-on-surface-variant/55"
                  value={text}
                  onChange={(event) => rhf.onChange(sanitizeIntInput(event.target.value, field.max))}
                  onBlur={rhf.onBlur}
                />
                {field.suffix ? <span className="pr-1 text-xs text-muted-foreground">{field.suffix}</span> : null}
                <button
                  type="button"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-r-2xl text-primary disabled:text-muted-foreground/50"
                  aria-label={`Sumar en ${field.label}`}
                  disabled={parsed != null && parsed >= field.max}
                  onClick={() => step(1)}
                >
                  <Icon name="add" size={20} />
                </button>
              </div>
              {field.quick?.length ? (
                <div className="flex flex-wrap gap-2">
                  {field.quick.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={text === option.value}
                      className={chipClass(text === option.value)}
                      onClick={() => rhf.onChange(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : null}
              <FieldFoot field={field} error={error} />
            </div>
          )
        }

        if (field.kind === 'money' || field.kind === 'decimal') {
          const money = field.kind === 'money'
          return (
            <div id={id} className="space-y-2">
              <FieldLabel field={field} htmlFor={`${id}-input`} />
              <div className="relative">
                {money ? (
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-on-surface-variant">
                    $
                  </span>
                ) : null}
                <Input
                  id={`${id}-input`}
                  inputMode={money ? 'numeric' : 'decimal'}
                  autoComplete="off"
                  placeholder={field.placeholder}
                  aria-invalid={invalid}
                  aria-describedby={describedBy(field, error)}
                  className={cn(softInput, money && 'pl-8', !money && field.suffix && 'pr-12', invalid && errorRing)}
                  value={text}
                  onChange={(event) =>
                    rhf.onChange(money ? formatCopInput(event.target.value) : sanitizeDecimalInput(event.target.value))
                  }
                  onBlur={rhf.onBlur}
                />
                {money ? (
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-on-surface-variant">
                    COP
                  </span>
                ) : field.suffix ? (
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-on-surface-variant">
                    {field.suffix}
                  </span>
                ) : null}
              </div>
              <FieldFoot field={field} error={error} />
            </div>
          )
        }

        if (field.kind === 'date') {
          return (
            <div id={id} className="space-y-2">
              <FieldLabel field={field} htmlFor={`${id}-input`} />
              <Input
                id={`${id}-input`}
                type="date"
                min={field.min}
                max={field.max}
                aria-invalid={invalid}
                aria-describedby={describedBy(field, error)}
                className={cn(softInput, invalid && errorRing)}
                value={text}
                onChange={(event) => rhf.onChange(event.target.value)}
                onBlur={rhf.onBlur}
              />
              {field.quick?.length ? (
                <div className="flex flex-wrap gap-2">
                  {field.quick.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={text === option.value}
                      className={chipClass(text === option.value)}
                      onClick={() => rhf.onChange(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : null}
              <FieldFoot field={field} error={error} />
            </div>
          )
        }

        return (
          <div id={id} className="space-y-2">
            <FieldLabel field={field} htmlFor={`${id}-input`} />
            <Input
              id={`${id}-input`}
              type={field.format === 'email' ? 'email' : 'text'}
              inputMode={field.format ? inputModeFor[field.format] : undefined}
              autoComplete={field.format ? (autoCompleteFor[field.format] ?? 'off') : 'off'}
              maxLength={field.format === 'phone' ? 12 : field.maxLength}
              placeholder={field.placeholder}
              aria-invalid={invalid}
              aria-describedby={describedBy(field, error)}
              className={cn(softInput, invalid && errorRing)}
              value={text}
              onChange={(event) => rhf.onChange(maskFor(field.format, event.target.value))}
              onBlur={(event) => {
                const cleaned = cleanOnBlur(field.format, event.target.value)
                if (cleaned !== text) rhf.onChange(cleaned)
                rhf.onBlur()
              }}
            />
            <FieldFoot field={field} error={error} />
          </div>
        )
      }}
    />
  )
}

export function FichaFields({ fields, columns = 1 }: { fields: FichaField[]; columns?: 1 | 2 }) {
  return (
    <div className={cn('grid gap-4', columns === 2 && 'sm:grid-cols-2')}>
      {fields.map((field) => (
        <div
          key={field.name}
          className={cn(
            columns === 2 && (field.kind === 'area' || field.kind === 'chips' || field.kind === 'choice' || field.kind === 'check') && 'sm:col-span-2'
          )}
        >
          <FieldControl field={field} />
        </div>
      ))}
    </div>
  )
}

export function FichaGroup({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t border-border/60 pt-5 first:border-t-0 first:pt-0">
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </section>
  )
}
