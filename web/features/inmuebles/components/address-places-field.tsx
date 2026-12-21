'use client'

import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { apiRequest } from '@/shared/lib/api-request'
import { cn } from '@/shared/lib/utils'
import { placesListboxKey } from '@/web/features/inmuebles/lib/places-listbox'
import { softInput, softLabel } from '@/web/features/inmuebles/lib/soft-form-styles'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

const COMPLEMENT_PARTS = ['Apto', 'Torre', 'Bloque', 'Casa', 'Interior', 'Local', 'No aplica'] as const

type Suggestion = { id: string; label: string; secondaryText?: string }
type PlaceLocation = {
  address: string
  city?: string
  neighborhood?: string
  department?: string
  lat: number
  lng: number
}

/**
 * Combobox de Places: shadcn no trae autocomplete con listbox ni sesión de Google.
 */
export function AddressPlacesField() {
  const { control, setValue, formState } = useFormContext<FichaValues>()
  const [session, setSession] = useState(() => crypto.randomUUID())
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const timer = useRef<number | null>(null)
  const addressError = formState.errors.address?.message
  const complementError = formState.errors.addressComplement?.message
  const lat = useWatch({ control, name: 'locationLat' })
  const lng = useWatch({ control, name: 'locationLng' })

  const places = useQuery({
    queryKey: ['portal', 'maps', 'geocode', query, session],
    enabled: query.trim().length >= 3,
    retry: false,
    queryFn: async () => {
      const params = new URLSearchParams({ q: query.trim(), session })
      const res = await apiRequest<{ suggestions: Suggestion[] }>(`/api/me/maps/geocode?${params}`)
      if (!res.success) throw new Error(res.error)
      return res.data.suggestions ?? []
    },
  })

  const details = useMutation({
    mutationFn: async (id: string) => {
      const params = new URLSearchParams({ id, session })
      const res = await apiRequest<{ location: PlaceLocation }>(`/api/me/maps/place?${params}`)
      if (!res.success) throw new Error(res.error)
      return res.data.location
    },
    onSuccess: (location) => {
      setValue('address', location.address, { shouldDirty: true })
      if (location.city) setValue('city', location.city, { shouldDirty: true })
      if (location.neighborhood) setValue('neighborhood', location.neighborhood, { shouldDirty: true })
      if (location.department) setValue('department', location.department, { shouldDirty: true })
      setValue('locationLat', location.lat, { shouldDirty: true })
      setValue('locationLng', location.lng, { shouldDirty: true })
      setSession(crypto.randomUUID())
      setOpen(false)
    },
    onError: () => {
      setOpen(false)
      toast.error('No pudimos leer esa ubicación. Escribe la dirección a mano.')
    },
  })

  const suggestions = places.data ?? []
  const manual = places.isError

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    []
  )

  function schedule(next: string) {
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setQuery(next), 300)
  }

  function choose(index: number) {
    const item = suggestions[index]
    if (!item) return
    details.mutate(item.id)
  }

  return (
    <div className="space-y-4">
      <Controller
        name="address"
        control={control}
        render={({ field }) => (
          <div id="ficha-address" className="space-y-2">
            <Label htmlFor="address" className={softLabel}>
              Dirección<span className="ml-0.5 text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="address"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls="address-suggestions"
              aria-activedescendant={open && suggestions[active] ? `address-opt-${active}` : undefined}
              placeholder="Ej: Cra 43A # 1-50"
              autoComplete="off"
              className={cn(softInput, addressError && 'ring-2 ring-destructive/40')}
              aria-invalid={Boolean(addressError)}
              maxLength={200}
              value={field.value}
              onChange={(event) => {
                field.onChange(event.target.value)
                setValue('locationLat', null)
                setValue('locationLng', null)
                setOpen(true)
                setActive(0)
                schedule(event.target.value)
              }}
              onFocus={() => {
                if (suggestions.length > 0) setOpen(true)
              }}
              onBlur={() => setOpen(false)}
              onKeyDown={(event) => {
                if (!open) return
                const action = placesListboxKey(event.key, active, suggestions.length)
                if (action.type === 'none') return
                event.preventDefault()
                if (action.type === 'move') setActive(action.index)
                if (action.type === 'choose') choose(active)
                if (action.type === 'close') setOpen(false)
              }}
            />
            {open && suggestions.length > 0 ? (
              <ul id="address-suggestions" role="listbox" className="overflow-hidden rounded-xl border border-border bg-popover">
                {suggestions.map((item, index) => (
                  <li key={item.id} id={`address-opt-${index}`} role="option" aria-selected={index === active}>
                    <button
                      type="button"
                      className={cn('block w-full px-3 py-2 text-left text-sm', index === active && 'bg-accent')}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => choose(index)}
                    >
                      <span className="block text-foreground">{item.label}</span>
                      {item.secondaryText ? <span className="block text-xs text-muted-foreground">{item.secondaryText}</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {manual ? <p className="text-xs text-muted-foreground">Escribe la dirección a mano.</p> : null}
            {typeof addressError === 'string' ? <p className="text-xs text-destructive">{addressError}</p> : null}
          </div>
        )}
      />
      <Controller
        name="addressComplement"
        control={control}
        render={({ field }) => (
          <div id="ficha-addressComplement" className="space-y-2">
            <Label htmlFor="addressComplement" className={softLabel}>
              Complemento de dirección<span className="ml-0.5 text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="addressComplement"
              className={cn(softInput, complementError && 'ring-2 ring-destructive/40')}
              placeholder="Apto 502, Torre 3"
              maxLength={120}
              aria-invalid={Boolean(complementError)}
              value={field.value}
              onChange={field.onChange}
              onBlur={() => field.onChange(field.value.replace(/\s+/g, ' ').replace(/^,\s*|,\s*$/g, '').trim())}
            />
            <div className="flex flex-wrap gap-2" aria-label="Agregar al complemento">
              {COMPLEMENT_PARTS.map((part) => (
                <button
                  key={part}
                  type="button"
                  className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                  onClick={() => {
                    const current = String(field.value ?? '').trim()
                    if (part === 'No aplica') {
                      field.onChange('No aplica')
                      return
                    }
                    const base = current === 'No aplica' ? '' : current
                    field.onChange(base ? `${base}, ${part} ` : `${part} `)
                    window.setTimeout(() => {
                      const input = document.getElementById('addressComplement') as HTMLInputElement | null
                      input?.focus()
                      input?.setSelectionRange(input.value.length, input.value.length)
                    }, 0)
                  }}
                >
                  {part === 'No aplica' ? 'No aplica (casa o lote)' : `+ ${part}`}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Toca para agregar y escribe el número.</p>
            {typeof complementError === 'string' ? <p className="text-xs text-destructive">{complementError}</p> : null}
          </div>
        )}
      />
      {lat != null && lng != null ? (
        <a
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          href={`https://www.google.com/maps?q=${lat},${lng}`}
          target="_blank"
          rel="noreferrer"
        >
          Ver en el mapa
        </a>
      ) : null}
    </div>
  )
}
