'use client'

import { useMemo } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { FichaFields, FichaGroup, type FichaField } from '@/web/features/inmuebles/components/ficha-fields'
import {
  BILLING_OPTIONS,
  CONTRACT_MONTH_OPTIONS,
  FURNISHED_OPTIONS,
  INCLUDED_SERVICE_OPTIONS,
  PET_OPTIONS,
} from '@/web/features/inmuebles/ficha/ficha-options'
import {
  FICHA_LIMITS as L,
  addDaysIso,
  fichaVisibility,
  firstOfNextMonthIso,
  todayIso,
} from '@/web/features/inmuebles/ficha/ficha-input'
import { parseCopMoney } from '@/web/features/inmuebles/ficha/ficha-payload'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

function cop(value: number) {
  return `$${value.toLocaleString('es-CO')}`
}

export function PasoFinancieros() {
  const { control } = useFormContext<FichaValues>()
  const [propertyType, rentalPrice, adminFee, adminIncluded, publicServicesIncluded] = useWatch({
    control,
    name: ['propertyType', 'rentalPrice', 'adminFee', 'adminIncluded', 'publicServicesIncluded'],
  })
  const show = fichaVisibility({ propertyType, parkingSpaces: '', trashDeposit: '', publicServicesIncluded })
  const quickDates = useMemo(
    () => [
      { label: 'Ya está disponible', value: todayIso() },
      { label: 'En 15 días', value: addDaysIso(15) },
      { label: 'Desde el próximo mes', value: firstOfNextMonthIso() },
    ],
    []
  )

  const rent = parseCopMoney(rentalPrice ?? '') ?? 0
  const admin = parseCopMoney(adminFee ?? '') ?? 0
  const monthly = adminIncluded ? rent : rent + admin

  const money: FichaField[] = [
    {
      kind: 'money',
      name: 'rentalPrice',
      label: 'Canon de arriendo',
      placeholder: '2.000.000',
      required: true,
      hint: `Valor mensual. Mínimo ${cop(L.rentMin)}.`,
    },
    { kind: 'money', name: 'adminFee', label: 'Administración', placeholder: '300.000', hint: 'Déjalo vacío si no aplica.' },
    { kind: 'check', name: 'adminIncluded', label: 'La administración ya está incluida en el canon' },
  ]

  const services: FichaField[] = [
    { kind: 'money', name: 'publicServicesApprox', label: 'Servicios públicos (aprox.)', placeholder: '250.000' },
    { kind: 'choice', name: 'publicServicesBilling', label: 'Facturación de servicios', options: BILLING_OPTIONS },
    { kind: 'check', name: 'publicServicesIncluded', label: 'Algunos servicios están incluidos en el canon' },
    ...(show.includedServices
      ? ([
          {
            kind: 'chips',
            name: 'includedServices',
            label: '¿Cuáles van incluidos?',
            options: INCLUDED_SERVICE_OPTIONS,
            required: true,
          },
        ] as FichaField[])
      : []),
  ]

  const terms: FichaField[] = [
    {
      kind: 'date',
      name: 'availableDate',
      label: 'Disponible desde',
      required: true,
      max: addDaysIso(L.availableDaysAhead),
      quick: quickDates,
    },
    {
      kind: 'count',
      name: 'minContractMonths',
      label: 'Contrato mínimo',
      min: 1,
      max: L.contractMonthsMax,
      suffix: 'meses',
      required: true,
      quick: CONTRACT_MONTH_OPTIONS,
    },
    { kind: 'choice', name: 'furnished', label: 'Amoblado', options: FURNISHED_OPTIONS },
    ...(show.occupants
      ? ([{ kind: 'count', name: 'maxOccupants', label: 'Máximo de habitantes', min: 1, max: L.occupantsMax }] as FichaField[])
      : []),
    { kind: 'chips', name: 'petsRules', label: '¿Acepta mascotas?', options: PET_OPTIONS, mode: 'single' },
    {
      kind: 'text',
      name: 'depositConditions',
      label: 'Depósito o garantía',
      placeholder: 'Ej: Póliza de arrendamiento',
      maxLength: L.depositMax,
      hint: 'Opcional. Cómo garantizas el pago.',
    },
    {
      kind: 'area',
      name: 'rules',
      label: 'Otras normas',
      placeholder: 'No fumadores, no subarriendo…',
      maxLength: L.rulesMax,
    },
  ]

  const story: FichaField[] = [
    { kind: 'area', name: 'likedMost', label: '¿Qué es lo que más te gusta de este inmueble?', maxLength: L.storyMax },
    {
      kind: 'area',
      name: 'makesSpecial',
      label: '¿Qué lo hace especial frente a otros similares?',
      maxLength: L.storyMax,
    },
    {
      kind: 'area',
      name: 'nearbyPlaces',
      label: '¿Qué lugares importantes hay cerca?',
      placeholder: 'Ej: Estación del MIO a 2 cuadras, Unicentro, colegios…',
      maxLength: L.storyMax,
    },
  ]

  return (
    <div className="space-y-6">
      <FichaGroup title="Valores">
        <FichaFields fields={money} columns={2} />
        {rent > 0 ? (
          <p className="rounded-2xl bg-primary/5 px-4 py-3 text-sm text-foreground">
            Tu inquilino pagaría <strong>{cop(monthly)}</strong> al mes
            {adminIncluded || admin === 0 ? '.' : ' (canon + administración).'}
          </p>
        ) : null}
      </FichaGroup>
      <FichaGroup title="Servicios públicos">
        <FichaFields fields={services} columns={2} />
      </FichaGroup>
      <FichaGroup title="Condiciones del arriendo">
        <FichaFields fields={terms} columns={2} />
      </FichaGroup>
      <FichaGroup title="Cuéntanos más" hint="Opcional. Nos ayuda a escribir un mejor anuncio.">
        <FichaFields fields={story} />
      </FichaGroup>
    </div>
  )
}
