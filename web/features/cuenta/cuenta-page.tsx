'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { safeNextPath } from '@/shared/lib/safe-next-path'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Form } from '@/shared/components/ui/form'
import { FormInputField } from '@/shared/components/form'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Icon } from '@/shared/components/ui/icon'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { isValidColombianPhone } from '@/shared/lib/phone'
import { useMe, usePatchMe } from '@/web/use-queries/hooks/use-me'
import { cn } from '@/shared/lib/utils'

const cuentaSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Escribe tu nombre')
    .max(80)
    .refine((v) => v !== '.', 'Escribe tu nombre'),
  lasname: z
    .string()
    .trim()
    .min(2, 'Escribe tu apellido')
    .max(80)
    .refine((v) => v !== '.', 'Escribe tu apellido'),
  phone: z
    .string()
    .trim()
    .refine((v) => isValidColombianPhone(v), {
      message: 'Celular colombiano de 10 dígitos (empieza en 3)',
    }),
})

type CuentaValues = z.infer<typeof cuentaSchema>

const softInput =
  'h-12 rounded-2xl border-0 bg-muted/80 px-4 text-[15px] font-semibold text-on-surface shadow-none placeholder:font-medium placeholder:text-on-surface-variant/55 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20'
const softLabel = 'text-[11px] font-bold uppercase tracking-[0.08em] text-on-surface-variant'

export function CuentaPage() {
  const router = useRouter()
  const nextPath = safeNextPath(useSearchParams().get('next'))
  const { data, isLoading, isError, refetch } = useMe()
  const patch = usePatchMe()

  const form = useForm<CuentaValues>({
    resolver: zodResolver(cuentaSchema),
    mode: 'onBlur',
    values: data
      ? {
          name: data.name && data.name !== '.' ? data.name : '',
          lasname: data.lasname && data.lasname !== '.' ? data.lasname : '',
          phone: data.phone ?? '',
        }
      : undefined,
  })

  const watchedName = useWatch({ control: form.control, name: 'name' })
  const watchedLast = useWatch({ control: form.control, name: 'lasname' })

  const onSubmit = async (values: CuentaValues) => {
    try {
      await patch.mutateAsync(values)
      toast.success('Listo. Ya guardamos tu perfil.')
      router.push(nextPath ?? '/mis-inmuebles')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos guardar')
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <Skeleton className="mx-auto h-24 w-24 rounded-full" />
        <Skeleton className="mx-auto h-10 w-64 rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-[28px]" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-lg rounded-[28px] bg-white p-8 text-center shadow-[var(--shadow-soft)]">
        <p className="text-on-surface-variant">No pudimos cargar tu cuenta.</p>
        <button
          type="button"
          className="mt-4 rounded-full bg-primary px-5 py-2.5 text-[13px] font-bold text-white"
          onClick={() => refetch()}
        >
          Reintentar
        </button>
      </div>
    )
  }

  const initial =
    (watchedName?.trim()?.[0] || data.email?.[0] || 'T').toUpperCase() +
    (watchedLast?.trim()?.[0] || '').toUpperCase()

  return (
    <div className="relative mx-auto w-full max-w-lg pb-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 -top-10 h-56 w-56 rounded-full bg-primary-fixed/50 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 top-24 h-40 w-40 rounded-full bg-secondary-fixed/40 blur-3xl"
      />

      <div className="relative flex flex-col items-center text-center">
        <div className="relative mb-4">
          <div className="absolute inset-0 scale-125 rounded-full bg-gradient-to-br from-primary-fixed to-secondary-fixed opacity-70 blur-md" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary-container text-[28px] font-extrabold tracking-tight text-white shadow-[0_16px_36px_rgba(79,70,229,0.35)]">
            {initial}
          </div>
          <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-surface bg-emerald-500 text-white shadow-sm">
            <Icon name="edit" size={14} />
          </span>
        </div>

        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
            Paso 1 · Tu perfil
          </span>
        </div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-on-surface">
          ¿Cómo te llamas?
        </h1>
        <p className="mt-1.5 max-w-sm text-[14px] leading-snug text-on-surface-variant">
          Así quedan tus inmuebles a tu nombre. Sin comisiones, tú decides el resto.
        </p>
      </div>

      <div className="relative mt-7 overflow-hidden rounded-[28px] bg-white/95 p-5 shadow-[var(--shadow-soft)] sm:p-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary-fixed/25 to-transparent" />

        <Form {...form}>
          <form className="relative space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="flex items-center gap-3 rounded-2xl bg-muted/70 px-4 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                <Icon name="mail" size={20} />
              </span>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Correo de acceso
                </p>
                <p className="truncate text-[14px] font-semibold text-on-surface">{data.email}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-on-surface-variant shadow-sm">
                <Icon name="lock" size={12} />
                Fijo
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormInputField<CuentaValues>
                name="name"
                label="Nombre"
                autoComplete="given-name"
                required
                placeholder="Andrea"
                className={softInput}
                labelClassName={softLabel}
              />
              <FormInputField<CuentaValues>
                name="lasname"
                label="Apellido"
                autoComplete="family-name"
                required
                placeholder="Gómez"
                className={softInput}
                labelClassName={softLabel}
              />
            </div>

            <Controller
              control={form.control}
              name="phone"
              render={({ field, fieldState }) => (
                <div className="space-y-2">
                  <Label htmlFor="phone" className={softLabel}>
                    Celular <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-2 z-10 inline-flex h-8 -translate-y-1/2 items-center rounded-xl bg-white px-2.5 text-[12px] font-bold text-primary shadow-sm">
                      +57
                    </span>
                    <Input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="3001234567"
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-invalid={!!fieldState.error}
                      className={cn(softInput, 'pl-[4.5rem]', fieldState.error && 'ring-2 ring-destructive/30')}
                    />
                  </div>
                  <p className="text-[12px] text-on-surface-variant">
                    10 dígitos colombianos, empieza en 3
                  </p>
                  {fieldState.error ? (
                    <p className="text-[12px] text-destructive">{fieldState.error.message}</p>
                  ) : null}
                </div>
              )}
            />

            <div className="rounded-2xl bg-gradient-to-r from-primary-fixed/40 via-muted to-secondary-fixed/30 px-4 py-3 text-left">
              <p className="text-[12px] font-semibold text-on-surface">
                {nextPath
                  ? 'Cuando guardes volverás a donde estabas.'
                  : 'Después de esto entras a tu portafolio y das de alta el primer inmueble.'}
              </p>
            </div>

            <button
              type="submit"
              disabled={patch.isPending}
              className="motion-press flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary px-6 py-4 text-[15px] font-bold text-white shadow-[0_14px_32px_rgba(79,70,229,0.35)] transition hover:shadow-[0_18px_40px_rgba(79,70,229,0.42)] disabled:opacity-60"
            >
              <Icon name="arrow_forward" size={20} />
              {patch.isPending
                ? 'Guardando…'
                : nextPath
                  ? 'Guardar y continuar'
                  : 'Continuar a mis inmuebles'}
            </button>
          </form>
        </Form>
      </div>
    </div>
  )
}
