'use client'

import { useMemo, useState } from 'react'
import { Controller, useFormContext, useWatch } from 'react-hook-form'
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
import { AddressPlacesField } from '@/web/features/inmuebles/components/address-places-field'
import { fieldDomId } from '@/web/features/inmuebles/components/ficha-fields'
import { FICHA_LIMITS as L } from '@/web/features/inmuebles/ficha/ficha-input'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'
import { softInput, softLabel, softSelect } from '@/web/features/inmuebles/lib/soft-form-styles'
import { neighborhoodsForCity } from '@/web/features/inmuebles/publicar/neighborhoods-by-city'
import {
  PINNED_CITIES,
  normalizeLocationText,
  pinFirst,
  useColombiaCities,
} from '@/web/features/inmuebles/publicar/use-colombia-cities'

type Option = { value: string; label: string }

const OTHER = '__otro'
const errorRing = 'ring-2 ring-destructive/40'

function matchOption(options: Option[], value: string): string | undefined {
  if (!value) return undefined
  const key = normalizeLocationText(value)
  return options.find((option) => normalizeLocationText(option.value) === key)?.value
}

function PlaceField({
  name,
  label,
  placeholder,
  options,
  disabled,
  freeText,
  onPick,
}: {
  name: 'department' | 'city' | 'neighborhood'
  label: string
  placeholder: string
  options: Option[]
  disabled?: boolean
  /** No list available: plain input. */
  freeText?: boolean
  onPick?: (value: string) => void
}) {
  const { control } = useFormContext<FichaValues>()
  const id = fieldDomId(name)
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message
        const matched = matchOption(options, field.value)
        const list = field.value && !matched ? [{ value: field.value, label: field.value }, ...options] : options
        return (
          <div id={id} className="space-y-2">
            <Label htmlFor={`${id}-input`} className={softLabel}>
              {label}
              <span className="ml-0.5 text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            {freeText ? (
              <Input
                id={`${id}-input`}
                className={cn(softInput, error && errorRing)}
                placeholder={placeholder}
                maxLength={L.placeMax}
                aria-invalid={Boolean(error)}
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={() => field.onChange(field.value.replace(/\s+/g, ' ').trim())}
              />
            ) : (
              <Select
                value={matched ?? (field.value || undefined)}
                disabled={disabled}
                onValueChange={(value) => {
                  field.onChange(value)
                  onPick?.(value)
                }}
              >
                <SelectTrigger
                  id={`${id}-input`}
                  className={cn(softSelect, error && errorRing)}
                  aria-invalid={Boolean(error)}
                >
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {list.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {typeof error === 'string' ? (
              <p className="text-xs text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        )
      }}
    />
  )
}

function NeighborhoodField({ city }: { city: string }) {
  const { control, setValue } = useFormContext<FichaValues>()
  const current = useWatch({ control, name: 'neighborhood' })
  const known = useMemo(() => neighborhoodsForCity(city), [city])
  const options = useMemo(() => known.map((item) => ({ value: item, label: item })), [known])
  const inList = Boolean(matchOption(options, current))
  const [typing, setTyping] = useState(false)
  const id = fieldDomId('neighborhood')

  if (options.length === 0) {
    return <PlaceField name="neighborhood" label="Barrio o sector" placeholder="Ej: Granada" options={[]} freeText />
  }

  const manual = typing || (Boolean(current) && !inList)
  return (
    <div className="space-y-2">
      {manual ? (
        <PlaceField name="neighborhood" label="Barrio o sector" placeholder="Escribe el barrio" options={[]} freeText />
      ) : (
        <PlaceField
          name="neighborhood"
          label="Barrio o sector"
          placeholder="Elige el barrio"
          options={[...options, { value: OTHER, label: 'No está en la lista' }]}
          onPick={(value) => {
            if (value !== OTHER) return
            setValue('neighborhood', '', { shouldDirty: true })
            setTyping(true)
            window.setTimeout(() => document.getElementById(`${id}-input`)?.focus(), 0)
          }}
        />
      )}
      <button
        type="button"
        className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
        onClick={() => {
          setTyping(!manual)
          if (manual) setValue('neighborhood', '', { shouldDirty: true })
        }}
      >
        {manual ? 'Elegir de la lista' : 'Escribirlo a mano'}
      </button>
    </div>
  )
}

export function PasoUbicacion() {
  const { control, setValue, getValues } = useFormContext<FichaValues>()
  const [department, city] = useWatch({ control, name: ['department', 'city'] })
  const { citiesByDepartment, departmentOptions, isLoading, error } = useColombiaCities()
  const listFailed = Boolean(error) || (!isLoading && departmentOptions.length === 0)

  const departmentKey = matchOption(departmentOptions, department ?? '')
  const cityOptions = useMemo(() => {
    if (!departmentKey) return []
    return pinFirst(
      (citiesByDepartment[departmentKey] ?? []).map((item) => ({ value: item, label: item })),
      PINNED_CITIES
    )
  }, [citiesByDepartment, departmentKey])

  return (
    <div className="space-y-4">
      <AddressPlacesField />
      <div className="grid gap-4 sm:grid-cols-2">
        <PlaceField
          name="department"
          label="Departamento"
          placeholder={isLoading ? 'Cargando…' : 'Elige el departamento'}
          options={departmentOptions}
          disabled={isLoading}
          freeText={listFailed}
          onPick={(value) => {
            const cities = citiesByDepartment[value] ?? []
            const currentCity = getValues('city')
            if (currentCity && !matchOption(cities.map((c) => ({ value: c, label: c })), currentCity)) {
              setValue('city', '', { shouldDirty: true })
              setValue('neighborhood', '', { shouldDirty: true })
            }
          }}
        />
        <PlaceField
          name="city"
          label="Ciudad o municipio"
          placeholder={departmentKey ? 'Elige la ciudad' : 'Primero el departamento'}
          options={cityOptions}
          disabled={!departmentKey}
          freeText={listFailed || (Boolean(department) && !departmentKey && !isLoading)}
          onPick={() => setValue('neighborhood', '', { shouldDirty: true })}
        />
      </div>
      <NeighborhoodField city={city ?? ''} />
      {listFailed ? (
        <p className="text-xs text-muted-foreground">No pudimos cargar la lista de ciudades. Escríbelas a mano.</p>
      ) : null}
    </div>
  )
}
