'use client'

import { FichaFields, type FichaField } from '@/web/features/inmuebles/components/ficha-fields'
import {
  BILLING_OPTIONS,
  FURNISHED_OPTIONS,
  INCLUDED_SERVICE_OPTIONS,
  PET_OPTIONS,
} from '@/web/features/inmuebles/ficha/ficha-options'

const FIELDS: FichaField[] = [
  { kind: 'text', name: 'rentalPrice', label: 'Precio de arriendo', placeholder: 'Ej: 2.000.000', inputMode: 'numeric' },
  { kind: 'text', name: 'adminFee', label: 'Valor de administración', placeholder: 'Ej: 300.000', inputMode: 'numeric' },
  { kind: 'check', name: 'adminIncluded', label: 'La administración está incluida en el canon de arriendo' },
  { kind: 'text', name: 'publicServicesApprox', label: 'Valor aproximado de servicios públicos', inputMode: 'numeric' },
  { kind: 'check', name: 'publicServicesIncluded', label: 'Los servicios están incluidos en el canon' },
  { kind: 'select', name: 'publicServicesBilling', label: 'Facturación servicios públicos', options: BILLING_OPTIONS },
  { kind: 'text', name: 'depositConditions', label: 'Depósito (monto o meses)', placeholder: 'Ej: 1 mes' },
  { kind: 'text', name: 'minContractMonths', label: 'Contrato mínimo (meses)', placeholder: 'Ej: 12', inputMode: 'numeric' },
  { kind: 'date', name: 'availableDate', label: 'Fecha de disponibilidad' },
  { kind: 'select', name: 'furnished', label: 'Amoblado', options: FURNISHED_OPTIONS },
  { kind: 'text', name: 'maxOccupants', label: 'Número máximo de habitantes', inputMode: 'numeric' },
  { kind: 'area', name: 'rules', label: 'Otras normas', placeholder: 'No fumadores, no subarriendo…' },
  { kind: 'area', name: 'likedMost', label: '¿Qué es lo que más te gusta de este inmueble?' },
  { kind: 'area', name: 'makesSpecial', label: '¿Qué hace especial esta propiedad frente a otras similares?' },
  { kind: 'area', name: 'nearbyPlaces', label: '¿Qué lugares importantes hay cerca?' },
]

export function PasoFinancieros() {
  return (
    <div className="space-y-4">
      <FichaFields fields={FIELDS} />
      <FichaFields fields={[{ kind: 'chips', name: 'petsRules', label: 'Mascotas', options: PET_OPTIONS, mode: 'single' }]} />
      <FichaFields
        fields={[{ kind: 'chips', name: 'includedServices', label: 'Servicios incluidos en el canon', options: INCLUDED_SERVICE_OPTIONS }]}
      />
    </div>
  )
}
