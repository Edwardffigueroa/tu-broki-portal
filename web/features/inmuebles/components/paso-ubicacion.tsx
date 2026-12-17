'use client'

import { AddressPlacesField } from '@/web/features/inmuebles/components/address-places-field'
import { FichaFields } from '@/web/features/inmuebles/components/ficha-fields'

export function PasoUbicacion() {
  return (
    <div className="space-y-4">
      <AddressPlacesField />
      <FichaFields
        fields={[
          { kind: 'text', name: 'department', label: 'Departamento', placeholder: 'Ej: Valle del Cauca' },
          { kind: 'text', name: 'city', label: 'Ciudad', placeholder: 'Ej: Cali' },
          { kind: 'text', name: 'neighborhood', label: 'Barrio / Sector', placeholder: 'Ej: Granada' },
        ]}
      />
    </div>
  )
}
