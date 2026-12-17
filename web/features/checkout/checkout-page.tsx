'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Icon } from '@/shared/components/ui/icon'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { cn } from '@/shared/lib/utils'
import { softInput, softLabel, softSelect } from '@/web/features/inmuebles/lib/soft-form-styles'
import { waAsesorHref } from '@/web/features/servicios/catalog'
import {
  checkoutErrorMessage,
  resolveCheckoutRedirect,
  useCheckoutOffer,
  useCreateCheckout,
  type CheckoutOffer,
} from '@/web/use-queries/hooks/use-checkout'
import { formatCop } from './format'
import { LATER, resolveInitialPropertyChoice } from './checkout-draft'
import { OpenPaymentBanner } from './open-payment-banner'

/** portal-contratacion-autogestionada: pay first, property now or later. */

export { LATER }

const DOC_TYPES = [
  { value: 'CC', label: 'Cédula de ciudadanía' },
  { value: 'CE', label: 'Cédula de extranjería' },
  { value: 'NIT', label: 'NIT' },
  { value: 'PP', label: 'Pasaporte' },
] as const

const schema = z.object({
  propertyChoice: z.string().min(1, 'Elige un inmueble o “Lo agrego después”'),
  sameAsAccount: z.boolean(),
  name: z.string().trim().min(2, 'Escribe el nombre'),
  lasname: z.string().trim().max(80),
  documentType: z.enum(['CC', 'CE', 'NIT', 'PP']),
  documentNumber: z.string().trim().min(5, 'Escribe el número de documento').max(20),
  email: z.string().trim().email('Escribe un correo válido'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?\d[\d\s]{6,18}$/, 'Escribe un celular válido'),
  acceptedTerms: z.boolean().refine((v) => v, 'Acepta los términos para seguir'),
  acceptedDataPolicy: z.boolean().refine((v) => v, 'Autoriza el tratamiento de datos para seguir'),
})

type Values = z.infer<typeof schema>

const draftKey = (offerId: string) => `tubroki-checkout:${offerId}`

function readDraft(offerId: string): Partial<Values> | null {
  try {
    const raw = window.sessionStorage.getItem(draftKey(offerId))
    return raw ? (JSON.parse(raw) as Partial<Values>) : null
  } catch {
    return null
  }
}

function writeDraft(offerId: string, values: Partial<Values> | null) {
  try {
    if (values) window.sessionStorage.setItem(draftKey(offerId), JSON.stringify(values))
    else window.sessionStorage.removeItem(draftKey(offerId))
  } catch {
    /* private mode: ignore */
  }
}

export function clearCheckoutDraft(offerId: string) {
  writeDraft(offerId, null)
}

function accountDefaults(data: CheckoutOffer): Pick<Values, 'name' | 'lasname' | 'documentType' | 'documentNumber' | 'email' | 'phone'> {
  const docType = DOC_TYPES.some((d) => d.value === data.account.documentType)
    ? (data.account.documentType as Values['documentType'])
    : 'CC'
  return {
    name: data.account.name && data.account.name !== '.' ? data.account.name : '',
    lasname: data.account.lasname ?? '',
    documentType: docType,
    documentNumber: data.account.documentNumber ?? '',
    email: data.account.email ?? '',
    phone: data.account.phone ?? '',
  }
}

function StepTitle({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-white">
        {n}
      </span>
      <div>
        <h2 className="text-[17px] font-bold text-on-surface">{title}</h2>
        {hint ? <p className="text-[13px] text-on-surface-variant">{hint}</p> : null}
      </div>
    </div>
  )
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-[12px] font-medium text-red-600">{message}</p> : null
}

export function CheckoutPage({ offerId }: { offerId: string }) {
  const searchParams = useSearchParams()
  const { data, isLoading, isError, refetch } = useCheckoutOffer(offerId)
  const create = useCreateCheckout()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      propertyChoice: '',
      sameAsAccount: true,
      name: '',
      lasname: '',
      documentType: 'CC',
      documentNumber: '',
      email: '',
      phone: '',
      acceptedTerms: false,
      acceptedDataPolicy: false,
    },
  })

  // Fill from the account, the saved draft (coming back from Wompi) and ?inmueble=.
  useEffect(() => {
    if (!data) return
    const draft = readDraft(offerId)
    form.reset({
      ...form.getValues(),
      ...accountDefaults(data),
      ...(draft ?? {}),
      // A saved choice that is no longer eligible is dropped (see checkout-draft).
      propertyChoice: resolveInitialPropertyChoice(
        data.properties,
        draft?.propertyChoice,
        searchParams.get('inmueble'),
      ),
      acceptedTerms: false,
      acceptedDataPolicy: false,
    })
  }, [data, offerId, searchParams, form])

  const sameAsAccount = form.watch('sameAsAccount')
  const choice = form.watch('propertyChoice')
  const selectedLabel = useMemo(
    () => data?.properties.find((p) => p.id === choice)?.label ?? null,
    [data, choice]
  )

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <Skeleton className="h-80 w-full rounded-3xl" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-sm">
        <Icon name="error" className="text-on-surface-variant" size={32} />
        <h1 className="text-[18px] font-bold text-on-surface">No pudimos cargar el servicio</h1>
        <button type="button" onClick={() => refetch()} className="rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white">
          Reintentar
        </button>
      </div>
    )
  }

  if (!data.offer.selfService) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-sm">
        <Icon name="support_agent" className="text-primary" size={32} />
        <h1 className="text-[18px] font-bold text-on-surface">Por ahora contratas con un asesor</h1>
        <p className="text-[14px] text-on-surface-variant">Te ayudamos por WhatsApp y te mandamos el link de pago.</p>
        <a href={waAsesorHref(`Hola, quiero contratar ${data.offer.title}.`)} target="_blank" rel="noreferrer" className="rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white">
          Escribir por WhatsApp
        </a>
      </div>
    )
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null)
    // Consent is never saved in the draft: the owner accepts again each time.
    const draft: Partial<Values> = { ...values }
    delete draft.acceptedTerms
    delete draft.acceptedDataPolicy
    writeDraft(offerId, draft)
    try {
      const res = await create.mutateAsync({
        offerId,
        propertyId: values.propertyChoice === LATER ? null : values.propertyChoice,
        acceptedTerms: true,
        acceptedDataPolicy: true,
        payer: {
          sameAsAccount: values.sameAsAccount,
          name: values.name,
          lasname: values.lasname,
          documentType: values.documentType,
          documentNumber: values.documentNumber,
          email: values.email,
          phone: values.phone.replace(/\s/g, ''),
        },
      })
      window.location.assign(resolveCheckoutRedirect(res.checkoutUrl, res.orderId))
    } catch (e) {
      setSubmitError(checkoutErrorMessage(e instanceof Error ? e.message : undefined))
    }
  })

  const errors = form.formState.errors
  const price = formatCop(data.offer.priceCop)

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-2xl flex-col gap-5 pb-10">
      <div className="flex items-center gap-3">
        <Link
          href="/servicios/productos/gestion-completa"
          aria-label="Volver a Gestión completa"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-100/80 bg-white text-on-surface shadow-sm"
        >
          <Icon name="arrow_back_ios_new" size={18} />
        </Link>
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-on-surface">Contratar {data.offer.title}</h1>
          <p className="text-[13px] text-on-surface-variant">Pagas una sola vez: {price}. Sin comisiones ni mensualidades.</p>
        </div>
      </div>

      <OpenPaymentBanner offerId={offerId} />

      {/* Step 1: property */}
      <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]" aria-labelledby="paso-inmueble">
        <StepTitle n={1} title="¿Para qué inmueble?" hint="Si aún no lo tienes en TuBroki, lo vinculas después de pagar." />
        <Controller
          control={form.control}
          name="propertyChoice"
          render={({ field }) => (
            <div role="radiogroup" aria-labelledby="paso-inmueble" className="flex flex-col gap-2">
              {data.properties.map((p) => (
                <label
                  key={p.id}
                  className={cn(
                    'flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors',
                    field.value === p.id ? 'border-primary bg-primary-fixed/40' : 'border-indigo-100 bg-white',
                    !p.eligible && 'cursor-not-allowed opacity-60'
                  )}
                >
                  <input
                    type="radio"
                    name={field.name}
                    value={p.id}
                    checked={field.value === p.id}
                    disabled={!p.eligible}
                    onChange={() => field.onChange(p.id)}
                    className="h-4 w-4 accent-[var(--color-primary,#4f46e5)]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-on-surface">{p.label}</span>
                    {p.reason ? <span className="block text-[12px] text-on-surface-variant">{p.reason}</span> : null}
                  </span>
                </label>
              ))}
              <label
                className={cn(
                  'flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors',
                  field.value === LATER ? 'border-primary bg-primary-fixed/40' : 'border-indigo-100 bg-white'
                )}
              >
                <input
                  type="radio"
                  name={field.name}
                  value={LATER}
                  checked={field.value === LATER}
                  onChange={() => field.onChange(LATER)}
                  className="h-4 w-4"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold text-on-surface">Lo agrego después</span>
                  <span className="block text-[12px] text-on-surface-variant">
                    Pagas ahora y vinculas el inmueble cuando quieras, incluso con el servicio en curso.
                  </span>
                </span>
              </label>
            </div>
          )}
        />
        <FieldError message={errors.propertyChoice?.message} />
      </section>

      {/* Step 2: billing */}
      <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
        <StepTitle n={2} title="Datos de facturación" hint="Quien paga recibe el recibo. El servicio queda a tu nombre." />
        <label className="flex items-center gap-2 text-[14px] font-semibold text-on-surface">
          <input
            type="checkbox"
            checked={sameAsAccount}
            onChange={(e) => {
              form.setValue('sameAsAccount', e.target.checked)
              if (e.target.checked) form.reset({ ...form.getValues(), ...accountDefaults(data), sameAsAccount: true })
            }}
            className="h-4 w-4"
          />
          Soy yo quien paga
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="co-name" className={softLabel}>Nombre</Label>
            <Input id="co-name" className={softInput} autoComplete="given-name" aria-invalid={!!errors.name} {...form.register('name')} />
            <FieldError message={errors.name?.message} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="co-lasname" className={softLabel}>Apellido</Label>
            <Input id="co-lasname" className={softInput} autoComplete="family-name" {...form.register('lasname')} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="co-doctype" className={softLabel}>Tipo de documento</Label>
            <Controller
              control={form.control}
              name="documentType"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="co-doctype" className={softSelect}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOC_TYPES.map((d) => (
                      <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="co-docnum" className={softLabel}>Número de documento</Label>
            <Input id="co-docnum" className={softInput} inputMode="numeric" aria-invalid={!!errors.documentNumber} {...form.register('documentNumber')} />
            <FieldError message={errors.documentNumber?.message} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="co-email" className={softLabel}>Correo</Label>
            <Input id="co-email" type="email" className={softInput} autoComplete="email" aria-invalid={!!errors.email} {...form.register('email')} />
            <FieldError message={errors.email?.message} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="co-phone" className={softLabel}>Celular</Label>
            <Input id="co-phone" type="tel" className={softInput} autoComplete="tel" aria-invalid={!!errors.phone} {...form.register('phone')} />
            <FieldError message={errors.phone?.message} />
          </div>
        </div>
      </section>

      {/* Summary */}
      <section className="flex flex-col gap-4 rounded-3xl border border-primary-fixed/50 bg-white p-5 shadow-[0_12px_32px_-12px_rgba(53,37,205,0.12)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Resumen</p>
            <h2 className="text-[17px] font-bold text-on-surface">{data.offer.title}</h2>
            <p className="text-[13px] text-on-surface-variant">
              {choice === LATER ? 'Inmueble: lo vinculas después' : selectedLabel ? `Inmueble: ${selectedLabel}` : 'Elige el inmueble arriba'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[22px] font-extrabold text-on-surface">{price}</p>
            <p className="text-[11px] font-semibold text-on-surface-variant">Un solo pago</p>
          </div>
        </div>
        <ul className="flex flex-col gap-1.5">
          {data.offer.includes.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[13px] text-on-surface">
              <Icon name="check_circle" className="mt-0.5 shrink-0 text-primary" size={16} filled />
              {item}
            </li>
          ))}
          {data.offer.excludes.length ? (
            <li className="flex items-start gap-2 text-[13px] text-on-surface-variant">
              <Icon name="info" className="mt-0.5 shrink-0" size={16} />
              No incluye: {data.offer.excludes.join(', ').toLowerCase()}.
            </li>
          ) : null}
        </ul>
        <div className="flex flex-col gap-2 border-t border-indigo-50 pt-3">
          <label className="flex items-start gap-2 text-[13px] text-on-surface">
            <input type="checkbox" className="mt-0.5 h-4 w-4" {...form.register('acceptedTerms')} />
            <span>Acepto los términos del servicio de TuBroki.</span>
          </label>
          <FieldError message={errors.acceptedTerms?.message} />
          <label className="flex items-start gap-2 text-[13px] text-on-surface">
            <input type="checkbox" className="mt-0.5 h-4 w-4" {...form.register('acceptedDataPolicy')} />
            <span>Autorizo el tratamiento de mis datos personales para gestionar el servicio y el pago.</span>
          </label>
          <FieldError message={errors.acceptedDataPolicy?.message} />
        </div>
        {submitError ? (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {submitError}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={create.isPending || form.formState.isSubmitting}
          className="motion-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary-container via-primary to-secondary px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)] disabled:opacity-60"
        >
          {create.isPending ? 'Abriendo el pago…' : `Pagar ${price} con Wompi`}
          <Icon name="lock" size={18} />
        </button>
        <p className="text-center text-[11px] text-on-surface-variant">Pago seguro con Wompi. No guardamos datos de tu tarjeta.</p>
      </section>
    </form>
  )
}
