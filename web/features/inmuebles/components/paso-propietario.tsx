'use client'

import { FichaFields } from '@/web/features/inmuebles/components/ficha-fields'
import { VisitScheduleGrid } from '@/web/features/inmuebles/components/visit-schedule-grid'
import { DOCUMENT_TYPE_OPTIONS, SHOWING_OPTIONS } from '@/web/features/inmuebles/ficha/ficha-options'

export function PasoPropietario() {
  return (
    <div className="space-y-5">
      <FichaFields fields={[{ kind: 'chips', name: 'showingPerson', label: '¿Quién mostrará el inmueble a los interesados?', options: SHOWING_OPTIONS }]} />
      <FichaFields
        fields={[
          { kind: 'text', name: 'showingPersonFirstName', label: 'Nombre' },
          { kind: 'text', name: 'showingPersonLastName', label: 'Apellido' },
          { kind: 'text', name: 'visitPhone', label: 'Teléfono de contacto para las visitas', inputMode: 'tel' },
          { kind: 'text', name: 'visitEmail', label: 'Correo electrónico', inputMode: 'email' },
        ]}
      />
      <VisitScheduleGrid />
      <div className="space-y-3 rounded-2xl border border-border p-3">
        <h3 className="text-sm font-semibold text-foreground">Tus datos</h3>
        <p className="text-xs text-muted-foreground">Los usamos para identificarte en el caso. No bloquean este paso.</p>
        <FichaFields
          fields={[
            { kind: 'select', name: 'documentType', label: 'Tipo de documento', options: DOCUMENT_TYPE_OPTIONS },
            { kind: 'text', name: 'documentNumber', label: 'Número de documento' },
            { kind: 'text', name: 'ownerPhone', label: 'Tu celular', inputMode: 'tel' },
          ]}
        />
      </div>
    </div>
  )
}
