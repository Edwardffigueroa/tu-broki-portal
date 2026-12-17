'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Form } from '@/shared/components/ui/form'
import { FormInputField } from '@/shared/components/form'
import { Label } from '@/shared/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { Icon } from '@/shared/components/ui/icon'
import { PROPERTY_TYPES } from '@/shared/lib/property-catalog-options'
import { apiRequest } from '@/shared/lib/api-request'
import { cn } from '@/shared/lib/utils'
import {
  LISTING_ADMIN_OPTIONS,
  LISTING_AMENITIES,
  LISTING_COMMENTS_MAX,
  LISTING_CONTRACT_OPTIONS,
  LISTING_COUNT_VALUES,
  LISTING_PETS_OPTIONS,
  LISTING_PRICE_MAX,
  LISTING_STRATUM_OPTIONS,
  LISTING_TERMS_HREF,
} from '@/shared/lib/listing-catalog'
import type { OwnerProperty } from '@/shared/types/portal'
import {
  PROPERTY_TYPE_ICONS,
  softInput,
  softLabel,
  softSelect,
} from '@/web/features/inmuebles/lib/soft-form-styles'
import type { CreateWizardStep } from '@/web/features/inmuebles/lib/create-wizard'
import { useCreateListing } from '@/web/use-queries/hooks/use-properties'
import { ListingPhotosField } from '@/web/features/inmuebles/publicar/listing-photos-field'
import {
  LISTING_STEP_FIELDS,
  canSubmitListing,
  listingFormDefaults,
  listingFormSchema,
  type ListingFormValues,
} from '@/web/features/inmuebles/publicar/listing-form-schema'
import { mapListingFormToPayload } from '@/web/features/inmuebles/publicar/map-listing-payload'
import { neighborhoodsForCity } from '@/web/features/inmuebles/publicar/neighborhoods-by-city'
import { normalizeListingImages } from '@/web/features/inmuebles/publicar/normalize-listing-images'
import { PINNED_CITIES, pinFirst, useColombiaCities } from '@/web/features/inmuebles/publicar/use-colombia-cities'

const STEPS = [
  { id: 0 as const, label: 'Tipo', icon: 'category', title: '¿Qué vas a arrendar?', subtitle: 'Elige el tipo y súbele fotos claras. La primera es la portada.' },
  { id: 1 as const, label: 'Ubicación', icon: 'location_on', title: '¿Dónde queda?', subtitle: 'Departamento, ciudad, barrio y dirección.' },
  { id: 2 as const, label: 'Detalles', icon: 'tune', title: 'Cuéntanos lo básico', subtitle: 'Canon, alcobas y condiciones. Sin comisión porcentual: tú decides el precio.' },
] as const

function formatCopMask(digits: string): string {
  const cleaned = String(digits || '').replace(/\D/g, '')
  if (!cleaned) return ''
  const num = Number(cleaned)
  if (!Number.isFinite(num)) return ''
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(num)
}

function clampPriceDigits(raw: string): string {
  const cleaned = String(raw || '').replace(/\D/g, '')
  if (!cleaned) return ''
  const num = Number(cleaned)
  if (!Number.isFinite(num) || num > LISTING_PRICE_MAX) return String(LISTING_PRICE_MAX)
  return cleaned
}

async function uploadListingPhotos(propertyId: string, files: File[]) {
  for (const file of files) {
    const form = new FormData()
    form.append('file', file)
    const res = await apiRequest(`/api/properties/${propertyId}/photos`, {
      method: 'POST',
      body: form,
    })
    if (!res.success) throw new Error(res.error)
  }
}

export function PublicarGratisPage({ onCancel }: { onCancel?: () => void } = {}) {
  const router = useRouter()
  const create = useCreateListing()
  const [step, setStep] = useState<CreateWizardStep>(0)
  const [publishStatus, setPublishStatus] = useState<'idle' | 'publishing' | 'error' | 'success'>('idle')
  const [created, setCreated] = useState<OwnerProperty | null>(null)
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [mediaRetrying, setMediaRetrying] = useState(false)
  const [pendingPhotos, setPendingPhotos] = useState<File[]>([])
  const { citiesByDepartment, departmentOptions, error: locationError, isLoading: loadingCities } =
    useColombiaCities()

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    mode: 'onBlur',
    defaultValues: listingFormDefaults(),
  })

  const department = useWatch({ control: form.control, name: 'department' })
  const city = useWatch({ control: form.control, name: 'city' })
  const propertyType = useWatch({ control: form.control, name: 'propertyType' })
  const neighborhoodSelect = useWatch({ control: form.control, name: 'neighborhoodSelect' })
  const stepMeta = STEPS[step]

  const cityOptions = useMemo(() => {
    if (!department) return []
    return pinFirst(
      (citiesByDepartment[department] || []).map((c) => ({ value: c, label: c })),
      PINNED_CITIES
    )
  }, [citiesByDepartment, department])

  const neighborhoodOptions = useMemo(() => neighborhoodsForCity(city || ''), [city])

  useEffect(() => {
    form.setValue('city', '')
    form.setValue('neighborhoodSelect', '')
    form.setValue('neighborhoodOther', '')
  }, [department, form])

  useEffect(() => {
    form.setValue('neighborhoodSelect', '')
    form.setValue('neighborhoodOther', '')
  }, [city, form])

  const typeLabel = useMemo(
    () => PROPERTY_TYPES.find((t) => t.value === propertyType)?.label ?? 'Inmueble',
    [propertyType]
  )

  const goNext = async () => {
    const fields = LISTING_STEP_FIELDS[step]
    const ok = await form.trigger(fields)
    if (!ok) return
    if (step < 2) setStep((s) => (s + 1) as CreateWizardStep)
  }

  const closeWizard = () => {
    if (onCancel) {
      onCancel()
      return
    }
    router.push('/servicios/productos/publicaciones')
  }

  const goBack = () => {
    if (step === 0) {
      closeWizard()
      return
    }
    setStep((s) => (s - 1) as CreateWizardStep)
  }

  const publish = async (values: ListingFormValues) => {
    setPublishStatus('publishing')
    setMediaError(null)
    try {
      const { files, failedNames } = await normalizeListingImages(values.images)
      if (!files.length) {
        throw new Error(
          failedNames.length
            ? 'No pudimos leer esas fotos. Prueba JPG o PNG.'
            : 'Sube al menos una foto del inmueble.'
        )
      }
      setPendingPhotos(files)
      const property = await create.mutateAsync(mapListingFormToPayload(values))
      setCreated(property)
      try {
        await uploadListingPhotos(property.id, files)
      } catch (e) {
        setMediaError(e instanceof Error ? e.message : 'El inmueble quedó creado, pero las fotos no se subieron.')
      }
      setPublishStatus('success')
    } catch (e) {
      setPublishStatus('error')
      toast.error(e instanceof Error ? e.message : 'No pudimos publicar')
    }
  }

  const onSubmit = async (values: ListingFormValues) => {
    if (!canSubmitListing(step)) {
      void goNext()
      return
    }
    await publish(values)
  }

  const retryPhotos = async () => {
    if (!created || mediaRetrying) return
    setMediaRetrying(true)
    try {
      await uploadListingPhotos(created.id, pendingPhotos)
      setMediaError(null)
      toast.success('Fotos listas.')
    } catch (e) {
      setMediaError(e instanceof Error ? e.message : 'No pudimos subir las fotos.')
    } finally {
      setMediaRetrying(false)
    }
  }

  if (publishStatus === 'publishing') {
    return (
      <div className="relative mx-auto flex min-h-[60vh] w-full max-w-lg flex-col items-center justify-center pb-10 text-center">
        <span className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <h1 className="text-[22px] font-extrabold text-on-surface">Estamos publicando tu inmueble</h1>
        <p className="mt-2 text-[14px] text-on-surface-variant">Espera unos segundos.</p>
      </div>
    )
  }

  if (publishStatus === 'success' && created) {
    return (
      <div className="relative mx-auto w-full max-w-lg pb-10">
        <div className="rounded-[28px] bg-white/95 p-6 shadow-[var(--shadow-soft)]">
          <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
            En validación
          </span>
          <h1 className="mt-3 text-[24px] font-extrabold tracking-tight text-on-surface">
            Tu inmueble fue enviado a verificación
          </h1>
          <p className="mt-2 text-[14px] text-on-surface-variant">
            En los próximos minutos el equipo de TuBroki estará validando tu inmueble. Los interesados te
            contactan directo a ti, sin exclusividad ni comisión.
          </p>
          <p className="mt-3 text-[14px] font-semibold text-on-surface">{created.name}</p>
          {mediaError ? (
            <div className="mt-4 rounded-2xl bg-amber-50 p-3 text-[13px] text-amber-900">
              <p className="font-bold">El inmueble quedó creado, pero las fotos no se subieron.</p>
              <p className="mt-1">{mediaError}</p>
              <button
                type="button"
                onClick={() => void retryPhotos()}
                className="mt-3 font-bold text-primary"
                disabled={mediaRetrying}
              >
                {mediaRetrying ? 'Subiendo fotos…' : 'Reintentar fotos'}
              </button>
            </div>
          ) : (
            <p className="mt-3 text-[12px] font-semibold text-emerald-700">Fotos listas.</p>
          )}
          <button
            type="button"
            onClick={() => router.push(`/mis-inmuebles/${created.id}?seccion=resumen`)}
            className="motion-press mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary px-6 py-4 text-[15px] font-bold text-white shadow-[0_14px_32px_rgba(79,70,229,0.35)]"
          >
            Ver el inmueble
            <Icon name="arrow_forward" size={20} />
          </button>
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="mt-2 w-full py-2 text-center text-[13px] font-bold text-on-surface-variant"
            >
              Volver a servicios
            </button>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="relative mx-auto w-full max-w-lg pb-10">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-20 -top-8 h-64 w-64 rounded-full bg-primary-fixed/45 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 top-40 h-48 w-48 rounded-full bg-secondary-fixed/35 blur-3xl"
      />

      <button
        type="button"
        onClick={goBack}
        className="relative -ml-2 mb-4 flex items-center gap-1 rounded-full px-2 py-1 text-on-surface-variant transition hover:text-primary"
      >
        <Icon name="arrow_back_ios" size={18} />
        <span className="text-[12px] font-semibold">{step === 0 ? 'Cancelar' : 'Atrás'}</span>
      </button>

      <div className="relative mb-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          {STEPS.map((s, i) => {
            const active = step === s.id
            const done = step > s.id
            return (
              <button
                key={s.id}
                type="button"
                disabled={s.id > step}
                onClick={() => s.id < step && setStep(s.id)}
                className={cn(
                  'flex flex-1 flex-col items-center gap-1.5 rounded-2xl px-1 py-2 transition',
                  active ? 'bg-white/90 shadow-sm' : 'opacity-70',
                  s.id > step && 'cursor-not-allowed opacity-40'
                )}
              >
                <span
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-bold',
                    done || active
                      ? 'bg-gradient-to-br from-primary to-secondary-container text-white shadow-[0_8px_18px_rgba(79,70,229,0.3)]'
                      : 'bg-muted text-on-surface-variant'
                  )}
                >
                  {done ? <Icon name="check" size={16} /> : i + 1}
                </span>
                <span className={cn('text-[11px] font-bold', active ? 'text-primary' : 'text-on-surface-variant')}>
                  {s.label}
                </span>
              </button>
            )
          })}
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-container transition-[width] duration-300 ease-[var(--ease-out)]"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="relative mb-5">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 shadow-sm">
          <Icon name={stepMeta.icon} className="text-primary" size={14} />
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
            Publicar gratis · {step + 1}/3
          </span>
        </div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-on-surface">{stepMeta.title}</h1>
        <p className="mt-1 text-[14px] text-on-surface-variant">{stepMeta.subtitle}</p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && step < 2 && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
              e.preventDefault()
              if ((e.target as HTMLElement).tagName === 'INPUT') void goNext()
            }
          }}
          noValidate
        >
          <div className="relative overflow-hidden rounded-[28px] bg-white/95 p-5 shadow-[var(--shadow-soft)] sm:p-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-primary-fixed/20 to-transparent" />

            {step === 0 ? (
              <div className="relative space-y-5">
                <Controller
                  control={form.control}
                  name="propertyType"
                  render={({ field, fieldState }) => (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {PROPERTY_TYPES.map((t) => {
                          const selected = field.value === t.value
                          return (
                            <button
                              key={t.value}
                              type="button"
                              onClick={() => field.onChange(t.value)}
                              className={cn(
                                'motion-press flex flex-col items-start gap-3 rounded-2xl p-3.5 text-left transition',
                                selected
                                  ? 'bg-gradient-to-br from-primary to-secondary-container text-white shadow-[0_12px_28px_rgba(79,70,229,0.32)]'
                                  : 'bg-muted/80 text-on-surface hover:bg-muted'
                              )}
                            >
                              <span
                                className={cn(
                                  'flex h-10 w-10 items-center justify-center rounded-xl',
                                  selected ? 'bg-white/20' : 'bg-white text-primary shadow-sm'
                                )}
                              >
                                <Icon name={PROPERTY_TYPE_ICONS[t.value] ?? 'home'} size={22} filled={selected} />
                              </span>
                              <span className="text-[13px] font-bold leading-tight">{t.label}</span>
                            </button>
                          )
                        })}
                      </div>
                      {fieldState.error ? (
                        <p className="text-[12px] text-destructive">{fieldState.error.message}</p>
                      ) : null}
                    </div>
                  )}
                />
                <Controller
                  control={form.control}
                  name="images"
                  render={({ field, fieldState }) => (
                    <ListingPhotosField
                      files={field.value ?? []}
                      error={fieldState.error?.message}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            ) : null}

            {step === 1 ? (
              <div className="relative space-y-4">
                <div className="flex items-center gap-3 rounded-2xl bg-muted/60 px-3.5 py-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                    <Icon name={PROPERTY_TYPE_ICONS[propertyType] ?? 'home'} size={22} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                      Tipo elegido
                    </p>
                    <p className="text-[14px] font-bold text-on-surface">{typeLabel}</p>
                  </div>
                </div>

                <SoftSelect
                  name="department"
                  label="Departamento *"
                  placeholder={loadingCities ? 'Cargando…' : 'Elige departamento'}
                  options={departmentOptions}
                  disabled={loadingCities}
                />
                <SoftSelect
                  name="city"
                  label="Ciudad *"
                  placeholder={!department ? 'Elige primero el departamento' : 'Elige ciudad'}
                  options={cityOptions}
                  disabled={!department}
                />
                {locationError ? <p className="text-[12px] text-destructive">{locationError}</p> : null}

                {neighborhoodOptions.length > 0 ? (
                  <SoftSelect
                    name="neighborhoodSelect"
                    label="Barrio o sector *"
                    placeholder="Escribe el barrio o sector"
                    options={[
                      ...neighborhoodOptions.map((n) => ({ value: n, label: n })),
                      { value: 'otro', label: 'Otro' },
                    ]}
                  />
                ) : (
                  <FormInputField<ListingFormValues>
                    name="neighborhoodSelect"
                    label="Barrio o sector"
                    required
                    placeholder="Granada"
                    className={softInput}
                    labelClassName={softLabel}
                  />
                )}
                {neighborhoodSelect === 'otro' ? (
                  <FormInputField<ListingFormValues>
                    name="neighborhoodOther"
                    label="¿Cuál barrio o sector?"
                    required
                    className={softInput}
                    labelClassName={softLabel}
                  />
                ) : null}

                <FormInputField<ListingFormValues>
                  name="address"
                  label="Dirección"
                  required
                  placeholder="Ej: Cra 43A # 1-50"
                  className={softInput}
                  labelClassName={softLabel}
                />
              </div>
            ) : null}

            {step === 2 ? (
              <div className="relative space-y-4">
                <div className="rounded-2xl bg-gradient-to-r from-primary-fixed/50 to-secondary-fixed/40 px-4 py-3">
                  <p className="text-[12px] font-bold text-primary">{typeLabel}</p>
                  <p className="truncate text-[14px] font-semibold text-on-surface">
                    {form.getValues('address') || 'Sin dirección'}
                    {city ? ` · ${city}` : ''}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <SoftSelect name="bedrooms" label="Habitaciones *" options={countOptions()} />
                  <SoftSelect name="bathrooms" label="Baños *" options={countOptions()} />
                  <SoftSelect name="parking" label="Parqueaderos *" options={countOptions()} />
                  <SoftSelect
                    name="stratum"
                    label="Estrato *"
                    options={LISTING_STRATUM_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  />
                </div>

                <Controller
                  control={form.control}
                  name="price"
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label className={softLabel}>Precio de arriendo *</Label>
                      <input
                        inputMode="numeric"
                        placeholder="Ej: $1.800.000"
                        className={cn(softInput, 'w-full', fieldState.error && 'ring-2 ring-destructive/30')}
                        value={formatCopMask(field.value)}
                        onChange={(e) => field.onChange(clampPriceDigits(e.target.value))}
                        onBlur={field.onBlur}
                      />
                      {fieldState.error ? (
                        <p className="text-[12px] text-destructive">{fieldState.error.message}</p>
                      ) : null}
                    </div>
                  )}
                />

                <SoftSelect
                  name="adminIncluded"
                  label="¿Incluye administración? *"
                  options={LISTING_ADMIN_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                />
                <SoftSelect
                  name="contractType"
                  label="Tipo de contrato *"
                  options={LISTING_CONTRACT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                />
                <SoftSelect
                  name="pets"
                  label="¿Acepta mascotas?"
                  options={[
                    { value: '', label: 'Sin indicar' },
                    ...LISTING_PETS_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
                  ]}
                />

                <FormInputField<ListingFormValues>
                  name="areaBuilt"
                  label="Área construida m²"
                  inputMode="decimal"
                  className={softInput}
                  labelClassName={softLabel}
                />
                <FormInputField<ListingFormValues>
                  name="areaPrivate"
                  label="Área total m²"
                  inputMode="decimal"
                  className={softInput}
                  labelClassName={softLabel}
                />

                <div className="space-y-2">
                  <p className={softLabel}>Amenidades</p>
                  <Controller
                    control={form.control}
                    name="amenities"
                    render={({ field }) => (
                      <div className="grid grid-cols-2 gap-2">
                        {LISTING_AMENITIES.map((opt) => {
                          const checked = field.value.includes(opt.value)
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                field.onChange(
                                  checked
                                    ? field.value.filter((v) => v !== opt.value)
                                    : [...field.value, opt.value]
                                )
                              }
                              className={cn(
                                'motion-press rounded-2xl px-3 py-2.5 text-left text-[12px] font-bold transition',
                                checked
                                  ? 'bg-primary text-white'
                                  : 'bg-muted/80 text-on-surface hover:bg-muted'
                              )}
                            >
                              {opt.label}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label className={softLabel} htmlFor="listing-comments">
                    Condiciones y/o comentarios adicionales
                  </Label>
                  <Controller
                    control={form.control}
                    name="comments"
                    render={({ field }) => (
                      <textarea
                        id="listing-comments"
                        rows={4}
                        maxLength={LISTING_COMMENTS_MAX}
                        placeholder="Ej: depósito 1 mes, mínimo 6 meses"
                        className={cn(softInput, 'h-auto min-h-[96px] py-3')}
                        value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value.slice(0, LISTING_COMMENTS_MAX))}
                      />
                    )}
                  />
                </div>

                <Controller
                  control={form.control}
                  name="acceptedTerms"
                  render={({ field, fieldState }) => (
                    <div className="space-y-1">
                      <label className="flex items-start gap-2 text-[13px] text-on-surface">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 accent-primary"
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                        <span>
                          Acepto los{' '}
                          <a
                            href={LISTING_TERMS_HREF}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-primary underline-offset-2 hover:underline"
                          >
                            términos de publicación
                          </a>{' '}
                          para publicar este inmueble.
                        </span>
                      </label>
                      {fieldState.error ? (
                        <p className="text-[12px] text-destructive">{fieldState.error.message}</p>
                      ) : null}
                    </div>
                  )}
                />
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            {step < 2 ? (
              <button
                type="button"
                onClick={() => void goNext()}
                className="motion-press flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary px-6 py-4 text-[15px] font-bold text-white shadow-[0_14px_32px_rgba(79,70,229,0.35)]"
              >
                Continuar
                <Icon name="arrow_forward" size={20} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={create.isPending}
                className="motion-press flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary px-6 py-4 text-[15px] font-bold text-white shadow-[0_14px_32px_rgba(79,70,229,0.35)] disabled:opacity-60"
              >
                <Icon name="campaign" size={20} />
                Publicar inmueble
              </button>
            )}
            {step === 2 ? (
              <p className="text-center text-[12px] text-on-surface-variant">
                Gratis, sin exclusividad. Queda en validación antes de verse en tubroki.com.
              </p>
            ) : null}
            {publishStatus === 'error' ? (
              <button
                type="button"
                onClick={() => void form.handleSubmit(onSubmit)()}
                className="text-center text-[13px] font-bold text-primary"
              >
                Intentar nuevamente
              </button>
            ) : null}
            <button
              type="button"
              onClick={closeWizard}
              className="text-center text-[13px] font-bold text-on-surface-variant"
            >
              Cancelar
            </button>
            <Link
              href="https://wa.me/573150949989?text=Hola%2C%20tengo%20un%20problema%20publicando%20mi%20inmueble%20desde%20el%20portal"
              className="text-center text-[12px] text-on-surface-variant"
            >
              ¿Tienes un problema?
            </Link>
          </div>
        </form>
      </Form>
    </div>
  )
}

function countOptions() {
  return LISTING_COUNT_VALUES.map((v) => ({ value: v, label: v }))
}

function SoftSelect({
  name,
  label,
  options,
  placeholder = 'Selecciona…',
  disabled,
}: {
  name: keyof ListingFormValues
  label: string
  options: { value: string; label: string }[]
  placeholder?: string
  disabled?: boolean
}) {
  return (
    <div className="space-y-2">
      <Label className={softLabel}>{label}</Label>
      <Controller
        name={name}
        render={({ field, fieldState }) => (
          <>
            <Select
              value={field.value ? String(field.value) : undefined}
              onValueChange={(value) => field.onChange(value === '__empty' ? '' : value)}
              disabled={disabled}
            >
              <SelectTrigger className={cn(softSelect, fieldState.error && 'ring-2 ring-destructive/30')}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                {options.map((opt) => (
                  <SelectItem key={opt.value || 'empty'} value={opt.value || '__empty'}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.error ? (
              <p className="text-[12px] text-destructive">{fieldState.error.message}</p>
            ) : null}
          </>
        )}
      />
    </div>
  )
}
