'use client'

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
import type { OwnerProperty } from '@/shared/types/portal'
import {
  normalizePropertyType,
  propertyTypeOptionsForSelect,
  PROPERTY_TYPE_VALUES,
} from '@/shared/lib/property-catalog-options'
import { COLOMBIA_CITIES } from '@/shared/lib/colombia-cities'
import { isValidColombianPhone } from '@/shared/lib/phone'
import { useUpdateProperty } from '@/web/use-queries/hooks/use-properties'
import { cn } from '@/shared/lib/utils'
import {
  PROPERTY_TYPE_ICONS,
  softInput,
  softLabel,
  softSelect,
} from '@/web/features/inmuebles/lib/soft-form-styles'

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
      { message: `${label} no válido` }
    )

const schema = z.object({
  propertyType: z
    .string()
    .min(1, 'Elige el tipo')
    .transform(normalizePropertyType)
    .pipe(z.enum(PROPERTY_TYPE_VALUES, { errorMap: () => ({ message: 'Tipo no válido' }) })),
  address: z.string().trim().min(5, 'Dirección incompleta').max(200),
  city: z.string().trim().min(2, 'Ciudad requerida').max(80),
  cityPreset: z.string().optional(),
  neighborhood: z.string().trim().max(80).optional(),
  description: z.string().trim().max(5000).optional(),
  bedrooms: optionalNumString('Alcobas', { min: 0, max: 40, int: true }),
  bathrooms: optionalNumString('Baños', { min: 0, max: 40, int: true }),
  area: optionalNumString('Área', { min: 1, max: 100_000 }),
  rentalPrice: optionalNumString('Canon', { min: 0, max: 1_000_000_000, int: true }),
  estrato: optionalNumString('Estrato', { min: 0, max: 8, int: true }),
  adminFee: optionalNumString('Administración', { min: 0, max: 1_000_000_000, int: true }),
  parkingSpaces: optionalNumString('Parqueaderos', { min: 0, max: 40, int: true }),
  showingPersonName: z.string().trim().max(120).optional(),
  visitPhone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || isValidColombianPhone(v), {
      message: 'Celular colombiano de 10 dígitos (empieza en 3)',
    }),
  visitEmail: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: 'Correo inválido',
    }),
})

type Values = z.infer<typeof schema>

function toStr(n: number | null | undefined) {
  return n != null && n >= 0 ? String(n) : ''
}

function parseOpt(s?: string) {
  if (!s?.trim()) return undefined
  const n = Number(s.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(n) ? n : undefined
}

function resolveCityPreset(city: string) {
  return (COLOMBIA_CITIES as readonly string[]).includes(city) ? city : 'Otra'
}

function SectionTitle({
  icon,
  title,
  subtitle,
}: {
  icon: string
  title: string
  subtitle: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary shadow-sm">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <h3 className="text-[17px] font-extrabold tracking-tight text-on-surface">{title}</h3>
        <p className="text-[13px] text-on-surface-variant">{subtitle}</p>
      </div>
    </div>
  )
}

export function DatosSection({ property }: { property: OwnerProperty }) {
  const update = useUpdateProperty(property.id)
  const typeOptions = propertyTypeOptionsForSelect(property.propertyType)
  const preset = resolveCityPreset(property.city)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    values: {
      propertyType: normalizePropertyType(property.propertyType) || property.propertyType,
      address: property.address,
      city: property.city,
      cityPreset: preset,
      neighborhood: property.neighborhood ?? '',
      description: property.description ?? '',
      bedrooms: toStr(property.bedrooms),
      bathrooms: toStr(property.bathrooms),
      area: toStr(property.area),
      rentalPrice: toStr(property.rentalPrice),
      estrato: toStr(property.estrato),
      adminFee: toStr(property.adminFee),
      parkingSpaces: toStr(property.parkingSpaces),
      showingPersonName: property.showingPersonName ?? '',
      visitPhone: property.visitPhone ?? '',
      visitEmail: property.visitEmail ?? '',
    },
  })

  const cityPreset = useWatch({ control: form.control, name: 'cityPreset' })

  const onSubmit = async (values: Values) => {
    try {
      await update.mutateAsync({
        propertyType: values.propertyType,
        address: values.address,
        city: values.city.trim(),
        neighborhood: values.neighborhood?.trim() || undefined,
        description: values.description?.trim() || undefined,
        bedrooms: parseOpt(values.bedrooms),
        bathrooms: parseOpt(values.bathrooms),
        area: parseOpt(values.area),
        rentalPrice: parseOpt(values.rentalPrice),
        estrato: parseOpt(values.estrato),
        adminFee: parseOpt(values.adminFee),
        parkingSpaces: parseOpt(values.parkingSpaces),
        showingPersonName: values.showingPersonName?.trim() || undefined,
        visitPhone: values.visitPhone?.trim() || undefined,
        visitEmail: values.visitEmail?.trim() || undefined,
      })
      toast.success('Guardamos los cambios.')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos guardar')
    }
  }

  return (
    <div className="relative w-full pb-4">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 -top-6 h-48 w-48 rounded-full bg-primary-fixed/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 top-32 h-40 w-40 rounded-full bg-secondary-fixed/30 blur-3xl"
      />

      <Form {...form}>
        <form
          className="relative w-full space-y-8 overflow-hidden rounded-[28px] bg-white/95 p-5 shadow-[var(--shadow-soft)] sm:p-7"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary-fixed/25 to-transparent" />

          <div className="relative flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm">
                <Icon name="tune" className="text-primary" size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  Edición · una sola vista
                </span>
              </div>
              <h2 className="text-[24px] font-extrabold tracking-tight text-on-surface">
                Datos del inmueble
              </h2>
              <p className="mt-1 max-w-xl text-[14px] text-on-surface-variant">
                Todo en un solo lugar. Misma claridad que al crear — sin pasos, tú decides qué
                actualizar.
              </p>
            </div>
          </div>

          {/* Tipo */}
          <section className="relative space-y-4">
            <SectionTitle
              icon="category"
              title="Tipo"
              subtitle="Elige cómo se clasifica tu unidad."
            />
            <Controller
              control={form.control}
              name="propertyType"
              render={({ field, fieldState }) => (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                    {typeOptions.map((t) => {
                      const selected = field.value === t.value
                      return (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => field.onChange(t.value)}
                          className={cn(
                            'motion-press flex flex-col items-start gap-2.5 rounded-2xl p-3.5 text-left transition',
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
                            <Icon
                              name={PROPERTY_TYPE_ICONS[t.value] ?? 'home'}
                              size={22}
                              filled={selected}
                            />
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
          </section>

          {/* Ubicación */}
          <section className="relative space-y-4">
            <SectionTitle
              icon="location_on"
              title="Ubicación"
              subtitle="Dirección y barrio para visitas y publicación."
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <FormInputField<Values>
                name="address"
                label="Dirección"
                required
                className={softInput}
                labelClassName={softLabel}
                containerClassName="lg:col-span-2"
              />

              <div className="space-y-2">
                <Label className={softLabel}>Ciudad *</Label>
                <Controller
                  control={form.control}
                  name="cityPreset"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(v) => {
                        field.onChange(v)
                        if (v !== 'Otra') form.setValue('city', v, { shouldValidate: true })
                        else form.setValue('city', '', { shouldValidate: false })
                      }}
                    >
                      <SelectTrigger className={softSelect}>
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
                  )}
                />
              </div>

              {cityPreset === 'Otra' ? (
                <FormInputField<Values>
                  name="city"
                  label="Nombre de la ciudad"
                  required
                  className={softInput}
                  labelClassName={softLabel}
                />
              ) : (
                <FormInputField<Values>
                  name="neighborhood"
                  label="Barrio"
                  className={softInput}
                  labelClassName={softLabel}
                />
              )}

              {cityPreset === 'Otra' ? (
                <FormInputField<Values>
                  name="neighborhood"
                  label="Barrio"
                  className={softInput}
                  labelClassName={softLabel}
                />
              ) : null}

              <FormInputField<Values>
                name="description"
                label="Descripción"
                placeholder="Lo que hace especial tu inmueble…"
                className={cn(softInput, 'min-h-[88px] py-3')}
                labelClassName={softLabel}
                containerClassName="lg:col-span-2"
              />
            </div>
          </section>

          {/* Características */}
          <section className="relative space-y-4">
            <SectionTitle
              icon="straighten"
              title="Características"
              subtitle="Números opcionales — puedes afinarlos cuando quieras."
            />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              <FormInputField<Values>
                name="bedrooms"
                label="Alcobas"
                inputMode="numeric"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<Values>
                name="bathrooms"
                label="Baños"
                inputMode="numeric"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<Values>
                name="area"
                label="Área (m²)"
                inputMode="decimal"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<Values>
                name="estrato"
                label="Estrato"
                inputMode="numeric"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<Values>
                name="parkingSpaces"
                label="Parqueaderos"
                inputMode="numeric"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<Values>
                name="rentalPrice"
                label="Canon (COP)"
                inputMode="numeric"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<Values>
                name="adminFee"
                label="Administración (COP)"
                inputMode="numeric"
                className={softInput}
                labelClassName={softLabel}
              />
            </div>
          </section>

          {/* Visitas */}
          <section className="relative space-y-4">
            <SectionTitle
              icon="person_pin"
              title="Contacto para visitas"
              subtitle="Quién atiende a los interesados."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormInputField<Values>
                name="showingPersonName"
                label="Quién muestra"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<Values>
                name="visitPhone"
                label="Celular"
                type="tel"
                placeholder="3001234567"
                helperText="10 dígitos, empieza en 3"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<Values>
                name="visitEmail"
                label="Correo"
                type="email"
                className={softInput}
                labelClassName={softLabel}
              />
            </div>
          </section>

          <button
            type="submit"
            disabled={update.isPending}
            className="motion-press flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary px-6 py-4 text-[15px] font-bold text-white shadow-[0_14px_32px_rgba(79,70,229,0.35)] disabled:opacity-60 sm:w-auto sm:min-w-[240px] sm:self-end"
          >
            <Icon name="save" size={20} />
            {update.isPending ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </form>
      </Form>
    </div>
  )
}
