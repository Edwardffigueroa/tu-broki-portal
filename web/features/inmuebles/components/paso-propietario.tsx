'use client'

import { useEffect, useRef } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Icon } from '@/shared/components/ui/icon'
import type { PortalUser } from '@/shared/types/portal'
import { FichaFields, FichaGroup } from '@/web/features/inmuebles/components/ficha-fields'
import { FichaDocs } from '@/web/features/inmuebles/components/ficha-docs'
import { VisitScheduleGrid } from '@/web/features/inmuebles/components/visit-schedule-grid'
import { DOCUMENT_TYPE_OPTIONS, SHOWING_OPTIONS } from '@/web/features/inmuebles/ficha/ficha-options'
import { FICHA_LIMITS as L, formatPhoneInput } from '@/web/features/inmuebles/ficha/ficha-input'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

function clean(value: string | null | undefined) {
  const text = (value ?? '').trim()
  return text === '.' ? '' : text
}

const DOCUMENT_HINTS: Record<string, string> = {
  CC: 'Solo números, sin puntos.',
  CE: 'Letras y números, como aparece en el documento.',
  NIT: 'Con dígito de verificación, por ejemplo 900123456-7.',
  PASAPORTE: 'Letras y números, como aparece en el pasaporte.',
}

export function PasoPropietario({ me, propertyId = null }: { me?: PortalUser; propertyId?: string | null }) {
  const { control, getValues, setValue, clearErrors } = useFormContext<FichaValues>()
  const [showingPerson, documentType] = useWatch({ control, name: ['showingPerson', 'documentType'] })
  const someoneElseShows = (showingPerson ?? []).some((item) => item !== 'propietario')
  const hadOwner = useRef((showingPerson ?? []).includes('propietario'))

  const mine = {
    first: clean(me?.name),
    last: clean(me?.lasname),
    phone: formatPhoneInput(clean(me?.phone)),
    email: clean(me?.email).toLowerCase(),
  }
  const canUseMine = Boolean(mine.first || mine.phone || mine.email)

  function fillMyData(onlyEmpty: boolean) {
    const pairs: [keyof FichaValues, string][] = [
      ['showingPersonFirstName', mine.first],
      ['showingPersonLastName', mine.last],
      ['visitPhone', mine.phone],
      ['visitEmail', mine.email],
    ]
    for (const [name, value] of pairs) {
      if (!value) continue
      if (onlyEmpty && String(getValues(name) ?? '').trim()) continue
      setValue(name, value, { shouldDirty: true })
      clearErrors(name)
    }
  }

  // Picking "El propietario" fills the empty contact fields with the owner's profile.
  useEffect(() => {
    const hasOwner = (showingPerson ?? []).includes('propietario')
    if (hasOwner && !hadOwner.current) fillMyData(true)
    hadOwner.current = hasOwner
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showingPerson])

  return (
    <div className="space-y-6">
      <FichaGroup title="Quién atiende las visitas">
        <FichaFields
          fields={[
            {
              kind: 'chips',
              name: 'showingPerson',
              label: '¿Quién mostrará el inmueble?',
              options: SHOWING_OPTIONS,
              required: true,
              hint: 'Puedes marcar más de una opción.',
            },
          ]}
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">Datos de la persona de contacto para las visitas.</p>
          {canUseMine ? (
            <button
              type="button"
              className="flex shrink-0 items-center gap-1 rounded-full border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/5"
              onClick={() => fillMyData(false)}
            >
              <Icon name="person" size={14} />
              Usar mis datos
            </button>
          ) : null}
        </div>
        <FichaFields
          columns={2}
          fields={[
            {
              kind: 'text',
              name: 'showingPersonFirstName',
              label: 'Nombre',
              format: 'name',
              maxLength: L.nameMax,
              required: true,
            },
            {
              kind: 'text',
              name: 'showingPersonLastName',
              label: 'Apellido',
              format: 'name',
              maxLength: L.nameMax,
              required: true,
            },
            {
              kind: 'text',
              name: 'visitPhone',
              label: 'Celular para visitas',
              placeholder: '300 123 4567',
              format: 'phone',
              required: true,
              hint: 'Lo verán las personas que agenden visita.',
            },
            {
              kind: 'text',
              name: 'visitEmail',
              label: 'Correo electrónico',
              placeholder: 'nombre@correo.com',
              format: 'email',
              maxLength: 120,
              required: true,
            },
          ]}
        />
      </FichaGroup>
      {someoneElseShows ? (
        <div className="space-y-2 rounded-2xl border border-border p-3">
          <p className="text-xs text-muted-foreground">
            Si otra persona muestra el inmueble, sube el poder del propietario. Es opcional, pero da tranquilidad a los
            interesados.
          </p>
          {propertyId ? (
            <FichaDocs propertyId={propertyId} only={['Poder del propietario']} title="Poder del propietario" />
          ) : (
            <p className="text-xs text-muted-foreground">Podrás subirlo cuando guardes la ubicación.</p>
          )}
        </div>
      ) : null}
      <FichaGroup title="Horarios de visita">
        <VisitScheduleGrid />
      </FichaGroup>
      <FichaGroup title="Tus datos" hint="Los usamos para identificarte en el caso. Son opcionales en este paso.">
        <FichaFields
          columns={2}
          fields={[
            { kind: 'select', name: 'documentType', label: 'Tipo de documento', options: DOCUMENT_TYPE_OPTIONS },
            {
              kind: 'text',
              name: 'documentNumber',
              label: 'Número de documento',
              format: 'document',
              maxLength: 20,
              hint: documentType ? DOCUMENT_HINTS[documentType] : undefined,
            },
            { kind: 'text', name: 'ownerPhone', label: 'Tu celular', placeholder: '300 123 4567', format: 'phone' },
          ]}
        />
      </FichaGroup>
    </div>
  )
}
