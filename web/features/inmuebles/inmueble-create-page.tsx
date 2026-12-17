'use client'

import { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
import {
  PROPERTY_TYPES,
  PROPERTY_TYPE_VALUES,
} from '@/shared/lib/property-catalog-options'
import { COLOMBIA_CITIES } from '@/shared/lib/colombia-cities'
import { useCreateProperty } from '@/web/use-queries/hooks/use-properties'
import { cn } from '@/shared/lib/utils'
import {
  PROPERTY_TYPE_ICONS,
  softInput,
  softLabel,
  softSelect,
} from '@/web/features/inmuebles/lib/soft-form-styles'
import {
  canSubmitCreateDraft,
  type CreateWizardStep,
} from '@/web/features/inmuebles/lib/create-wizard'

const optionalNumString = (label: string, opts?: { min?: number; max?: number; int?: boolean }) =>
  z
    .string()
    .optional()
    .refine(
      (s) => {
        if (!s?.trim()) return true
        const n = Number(s.replace(/\./g, '').replace(',', '.'))
        if (!Number.isFinite(n)) return false
        if (opts?.int && !Number.isInteger(n)) return false
        if (opts?.min != null && n < opts.min) return false
        if (opts?.max != null && n > opts.max) return false
        return true
      },
      {
        message: opts?.int ? `${label}: número entero válido` : `${label}: número válido`,
      }
    )

const formSchema = z
  .object({
    propertyType: z.enum(PROPERTY_TYPE_VALUES, {
      errorMap: () => ({ message: 'Elige el tipo de inmueble' }),
    }),
    address: z
      .string()
      .trim()
      .min(5, 'Escribe la dirección completa')
      .max(200, 'Dirección demasiado larga'),
    city: z.string().trim().min(2, 'Elige o escribe la ciudad').max(80),
    cityOther: z.string().trim().max(80).optional(),
    neighborhood: z.string().trim().max(80).optional(),
    bedrooms: optionalNumString('Alcobas', { min: 0, max: 40, int: true }),
    bathrooms: optionalNumString('Baños', { min: 0, max: 40, int: true }),
    area: optionalNumString('Área', { min: 1, max: 100_000 }),
    rentalPrice: optionalNumString('Canon', { min: 0, max: 1_000_000_000, int: true }),
    estrato: optionalNumString('Estrato', { min: 0, max: 8, int: true }),
    parkingSpaces: optionalNumString('Parqueaderos', { min: 0, max: 40, int: true }),
  })
  .superRefine((vals, ctx) => {
    if (vals.city === 'Otra' && !vals.cityOther?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Escribe el nombre de la ciudad',
        path: ['cityOther'],
      })
    }
  })

type FormValues = z.infer<typeof formSchema>
type StepId = CreateWizardStep

const STEPS = [
  { id: 0 as const, label: 'Tipo', icon: 'category', title: '¿Qué vas a arrendar?', subtitle: 'Elige el tipo. Luego afinamos ubicación y detalles.' },
  { id: 1 as const, label: 'Ubicación', icon: 'location_on', title: '¿Dónde queda?', subtitle: 'Con la dirección ya puedes empezar a gestionar.' },
  { id: 2 as const, label: 'Detalles', icon: 'tune', title: 'Cuéntanos lo básico', subtitle: 'Opcional por ahora. Puedes completar después.' },
] as const

function parseOptionalNumber(s?: string) {
  if (!s?.trim()) return undefined
  const cleaned = s.replace(/\./g, '').replace(',', '.')
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : undefined
}

export function InmuebleCreatePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Coming from "Vincula tu inmueble" (portal checkout): go back there after creating.
  const volver = searchParams.get('volver')
  const safeVolver = volver && volver.startsWith('/') && !volver.startsWith('//') ? volver : null
  const create = useCreateProperty()
  const [step, setStep] = useState<StepId>(0)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onBlur',
    defaultValues: {
      propertyType: 'apartamento',
      address: '',
      city: 'Cali',
      cityOther: '',
      neighborhood: '',
      bedrooms: '',
      bathrooms: '',
      area: '',
      rentalPrice: '',
      estrato: '',
      parkingSpaces: '',
    },
  })

  const city = useWatch({ control: form.control, name: 'city' })
  const propertyType = useWatch({ control: form.control, name: 'propertyType' })
  const address = useWatch({ control: form.control, name: 'address' })
  const stepMeta = STEPS[step]

  const typeLabel = useMemo(
    () => PROPERTY_TYPES.find((t) => t.value === propertyType)?.label ?? 'Inmueble',
    [propertyType]
  )

  const goNext = async () => {
    if (step === 0) {
      const ok = await form.trigger('propertyType')
      if (ok) setStep(1)
      return
    }
    if (step === 1) {
      const fields: (keyof FormValues)[] =
        form.getValues('city') === 'Otra'
          ? ['address', 'city', 'cityOther']
          : ['address', 'city']
      const ok = await form.trigger(fields)
      if (ok) setStep(2)
    }
  }

  const onSubmit = async (values: FormValues) => {
    // Guard: Enter in earlier steps must not create a draft
    if (!canSubmitCreateDraft(step)) {
      void goNext()
      return
    }
    const cityValue = values.city === 'Otra' ? values.cityOther!.trim() : values.city
    const payload = {
      propertyType: values.propertyType,
      address: values.address,
      city: cityValue,
      neighborhood: values.neighborhood?.trim() || undefined,
      bedrooms: parseOptionalNumber(values.bedrooms),
      bathrooms: parseOptionalNumber(values.bathrooms),
      area: parseOptionalNumber(values.area),
      rentalPrice: parseOptionalNumber(values.rentalPrice),
      estrato: parseOptionalNumber(values.estrato),
      parkingSpaces: parseOptionalNumber(values.parkingSpaces),
    }
    try {
      const property = await create.mutateAsync(payload)
      if (safeVolver) {
        toast.success('Inmueble creado. Ahora vincúlalo a tu servicio.')
        const sep = safeVolver.includes('?') ? '&' : '?'
        router.push(`${safeVolver}${sep}vincular=${encodeURIComponent(property.id)}`)
        return
      }
      toast.success('Borrador listo. Ya puedes sumar fotos y servicios.')
      router.push(`/mis-inmuebles/${property.id}?seccion=resumen`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos guardar')
    }
  }

  const goBack = () => {
    if (step === 0) {
      router.push('/mis-inmuebles')
      return
    }
    setStep((s) => (s - 1) as StepId)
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
        <span className="text-[12px] font-semibold">{step === 0 ? 'Inmuebles' : 'Atrás'}</span>
      </button>

      {/* Progress */}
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
                <span
                  className={cn(
                    'text-[11px] font-bold',
                    active ? 'text-primary' : 'text-on-surface-variant'
                  )}
                >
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
            Alta de inmueble · {step + 1}/3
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
              <Controller
                control={form.control}
                name="propertyType"
                render={({ field, fieldState }) => (
                  <div className="relative space-y-3">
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

                <FormInputField<FormValues>
                  name="address"
                  label="Dirección"
                  required
                  placeholder="Calle 5 # 10-20"
                  className={softInput}
                  labelClassName={softLabel}
                />

                <div className="space-y-2">
                  <Label className={softLabel}>Ciudad *</Label>
                  <Controller
                    control={form.control}
                    name="city"
                    render={({ field, fieldState }) => (
                      <>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger
                            className={cn(softSelect, fieldState.error && 'ring-2 ring-destructive/30')}
                          >
                            <SelectValue placeholder="Elige ciudad" />
                          </SelectTrigger>
                          <SelectContent>
                            {COLOMBIA_CITIES.map((c) => (
                              <SelectItem key={c} value={c}>
                                {c}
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

                {city === 'Otra' ? (
                  <FormInputField<FormValues>
                    name="cityOther"
                    label="Nombre de la ciudad"
                    required
                    placeholder="Ej: Palmira"
                    className={softInput}
                    labelClassName={softLabel}
                  />
                ) : null}

                <FormInputField<FormValues>
                  name="neighborhood"
                  label="Barrio"
                  placeholder="Granada"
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
                    {address || 'Sin dirección'}
                    {city ? ` · ${city === 'Otra' ? form.getValues('cityOther') || 'Otra' : city}` : ''}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FormInputField<FormValues>
                    name="bedrooms"
                    label="Alcobas"
                    inputMode="numeric"
                    placeholder="2"
                    className={softInput}
                    labelClassName={softLabel}
                  />
                  <FormInputField<FormValues>
                    name="bathrooms"
                    label="Baños"
                    inputMode="numeric"
                    placeholder="2"
                    className={softInput}
                    labelClassName={softLabel}
                  />
                  <FormInputField<FormValues>
                    name="area"
                    label="Área (m²)"
                    inputMode="decimal"
                    placeholder="85"
                    className={softInput}
                    labelClassName={softLabel}
                  />
                  <FormInputField<FormValues>
                    name="estrato"
                    label="Estrato"
                    inputMode="numeric"
                    placeholder="4"
                    className={softInput}
                    labelClassName={softLabel}
                  />
                  <FormInputField<FormValues>
                    name="parkingSpaces"
                    label="Parqueaderos"
                    inputMode="numeric"
                    placeholder="1"
                    className={softInput}
                    labelClassName={softLabel}
                  />
                  <FormInputField<FormValues>
                    name="rentalPrice"
                    label="Canon (COP)"
                    inputMode="numeric"
                    placeholder="2500000"
                    helperText="Sin puntos. Vacío si aún no lo defines."
                    className={softInput}
                    labelClassName={softLabel}
                  />
                </div>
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
                <Icon name="check_circle" size={20} />
                {create.isPending ? 'Guardando…' : 'Crear borrador y abrir hub'}
              </button>
            )}
            {step === 2 ? (
              <p className="text-center text-[12px] text-on-surface-variant">
                Guardas un borrador. Fotos, visitas y servicios los sumas después.
              </p>
            ) : null}
          </div>
        </form>
      </Form>
    </div>
  )
}
