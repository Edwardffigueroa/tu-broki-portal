'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Form } from '@/shared/components/ui/form'
import { FormInputField } from '@/shared/components/form'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Icon } from '@/shared/components/ui/icon'
import { Label } from '@/shared/components/ui/label'
import { softInput, softLabel, softSelect } from '@/web/features/inmuebles/lib/soft-form-styles'
import { FinanzasMobileNav } from '@/web/features/finanzas/finanzas-mobile-nav'
import { MOCK_BANK_DEFAULT, type MockBankAccount } from '@/web/features/finanzas/mock-data'

const bankSchema = z.object({
  bankName: z.string().trim().min(2, 'Escribe el banco'),
  accountType: z.enum(['ahorros', 'corriente']),
  accountNumber: z
    .string()
    .trim()
    .min(6, 'Número de cuenta demasiado corto')
    .max(24, 'Revisa el número de cuenta'),
  holderName: z.string().trim().min(3, 'Nombre del titular'),
  holderDocType: z.enum(['CC', 'NIT', 'CE']),
  holderDocNumber: z.string().trim().min(5, 'Número de documento'),
})

type BankValues = z.infer<typeof bankSchema>

const INITIAL_DRAFT: BankValues = {
  bankName: MOCK_BANK_DEFAULT.bankName,
  accountType: MOCK_BANK_DEFAULT.accountType,
  accountNumber: '4521897633',
  holderName: MOCK_BANK_DEFAULT.holderName,
  holderDocType: MOCK_BANK_DEFAULT.holderDocType,
  holderDocNumber: MOCK_BANK_DEFAULT.holderDocNumber.replace(/\./g, ''),
}

function maskAccount(accountNumber: string) {
  return accountNumber.length > 4 ? `****${accountNumber.slice(-4)}` : accountNumber
}

export function DatosBancariosPage() {
  const [saved, setSaved] = useState<MockBankAccount>(MOCK_BANK_DEFAULT)
  /** Full (unmasked) values from the last successful save — source for edit/cancel. */
  const [lastDraft, setLastDraft] = useState<BankValues>(INITIAL_DRAFT)
  const [editing, setEditing] = useState(false)

  const form = useForm<BankValues>({
    resolver: zodResolver(bankSchema),
    defaultValues: INITIAL_DRAFT,
  })

  const startEditing = () => {
    form.reset(lastDraft)
    setEditing(true)
  }

  const onSubmit = (values: BankValues) => {
    setLastDraft(values)
    setSaved({
      ...values,
      accountNumber: maskAccount(values.accountNumber),
      isPrimary: true,
    })
    setEditing(false)
    toast.success('Datos bancarios guardados (mock). Aquí llegarán tus ingresos.')
  }

  const onCancel = () => {
    form.reset(lastDraft)
    setEditing(false)
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <FinanzasMobileNav />

      <header className="flex flex-col gap-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">Mock · Finanzas</p>
        <h1 className="text-[24px] font-extrabold tracking-tight text-on-surface">
          Mis Datos bancarios
        </h1>
        <p className="max-w-xl text-[14px] text-on-surface-variant">
          Cuenta donde TuBroki te deposita cánones y otros ingresos. Por ahora es un mock: no
          enviamos nada a un banco real.
        </p>
      </header>

      <div className="rounded-2xl border border-amber-100 bg-amber-50/80 px-4 py-3 text-[13px] text-amber-900">
        <div className="flex gap-2">
          <Icon name="info" size={18} className="mt-0.5 shrink-0" />
          <p>
            Esta pantalla es demo de producto. Cuando conectemos pagos reales, pediremos
            verificación del titular antes de desembolsar.
          </p>
        </div>
      </div>

      {!editing ? (
        <section className="rounded-2xl bg-white p-5 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                <Icon name="account_balance" size={26} />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Cuenta principal
                </p>
                <p className="text-[17px] font-extrabold text-on-surface">{saved.bankName}</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
              Activa
            </span>
          </div>

          <dl className="mb-5 space-y-3 text-[13px]">
            <Row
              label="Tipo"
              value={saved.accountType === 'ahorros' ? 'Ahorros' : 'Corriente'}
            />
            <Row label="Número" value={saved.accountNumber} />
            <Row label="Titular" value={saved.holderName} />
            <Row
              label="Documento"
              value={`${saved.holderDocType} ${saved.holderDocNumber}`}
            />
          </dl>

          <BrandButton
            type="button"
            fullWidth
            onClick={startEditing}
            className="inline-flex items-center justify-center gap-2"
          >
            <Icon name="edit" size={18} />
            Editar datos bancarios
          </BrandButton>
        </section>
      ) : (
        <section className="rounded-2xl bg-white p-5 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)]">
          <h2 className="mb-4 text-[16px] font-bold text-on-surface">Editar cuenta</h2>
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <FormInputField<BankValues>
                name="bankName"
                label="Banco"
                className={softInput}
                labelClassName={softLabel}
                required
              />

              <div className="space-y-1.5">
                <Label className={softLabel}>Tipo de cuenta</Label>
                <select className={softSelect} {...form.register('accountType')}>
                  <option value="ahorros">Ahorros</option>
                  <option value="corriente">Corriente</option>
                </select>
              </div>

              <FormInputField<BankValues>
                name="accountNumber"
                label="Número de cuenta"
                inputMode="numeric"
                className={softInput}
                labelClassName={softLabel}
                required
              />

              <FormInputField<BankValues>
                name="holderName"
                label="Nombre del titular"
                className={softInput}
                labelClassName={softLabel}
                required
              />

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className={softLabel}>Tipo doc.</Label>
                  <select className={softSelect} {...form.register('holderDocType')}>
                    <option value="CC">CC</option>
                    <option value="NIT">NIT</option>
                    <option value="CE">CE</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <FormInputField<BankValues>
                    name="holderDocNumber"
                    label="Número documento"
                    className={softInput}
                    labelClassName={softLabel}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <BrandButton type="submit" fullWidth loading={form.formState.isSubmitting}>
                  Guardar (mock)
                </BrandButton>
                <BrandButton type="button" variant="ghost" fullWidth onClick={onCancel}>
                  Cancelar
                </BrandButton>
              </div>
            </form>
          </Form>
        </section>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-muted pb-2 last:border-0">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className="font-semibold text-on-surface">{value}</dd>
    </div>
  )
}
