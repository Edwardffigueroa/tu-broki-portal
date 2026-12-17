'use client'

import { FichaFields, type FichaField } from '@/web/features/inmuebles/components/ficha-fields'
import {
  ACCESS_OPTIONS,
  AMENITY_OPTIONS,
  CONDITION_OPTIONS,
  FEATURE_OPTIONS,
  PARKING_CONDITION_OPTIONS,
  PARKING_LOCATION_OPTIONS,
  PARKING_TYPE_OPTIONS,
  PARKING_USE_OPTIONS,
  REGIME_OPTIONS,
  STRATUM_OPTIONS,
  TRASH_LOCATION_OPTIONS,
  USE_OPTIONS,
  YES_NO_OPTIONS,
} from '@/web/features/inmuebles/ficha/ficha-options'

const BASICS: FichaField[] = [
  { kind: 'select', name: 'propertyRegime', label: 'Régimen del inmueble', options: REGIME_OPTIONS },
  { kind: 'select', name: 'accessType', label: 'Tipo de acceso', options: ACCESS_OPTIONS },
  { kind: 'select', name: 'propertyUse', label: 'Uso del inmueble', options: USE_OPTIONS },
  { kind: 'select', name: 'propertyCondition', label: 'Estado del inmueble', options: CONDITION_OPTIONS },
  { kind: 'text', name: 'officialId', label: 'Matrícula inmobiliaria / código CTL', placeholder: 'Ej: 370-123456' },
  { kind: 'area', name: 'description', label: 'Descripción detallada', placeholder: 'Cuéntanos lo mejor de tu inmueble.' },
]

const SIZE: FichaField[] = [
  { kind: 'text', name: 'area', label: 'Área construida (m²)', placeholder: 'Ej: 65', inputMode: 'decimal' },
  { kind: 'text', name: 'privateAreaM2', label: 'Área privada (m²) - opcional', placeholder: 'Ej: 60', inputMode: 'decimal' },
  { kind: 'text', name: 'lotAreaM2', label: 'Área total del lote (si aplica)', placeholder: 'Ej: 120', inputMode: 'decimal' },
  { kind: 'text', name: 'bedrooms', label: 'Habitaciones', placeholder: 'Ej: 3', inputMode: 'numeric' },
  { kind: 'text', name: 'bathrooms', label: 'Baños completos', placeholder: 'Ej: 2', inputMode: 'numeric' },
  { kind: 'text', name: 'halfBathrooms', label: 'Baños medios (opcional)', placeholder: 'Ej: 1', inputMode: 'numeric' },
  { kind: 'text', name: 'parkingSpaces', label: 'Parqueaderos', placeholder: 'Ej: 1', inputMode: 'numeric' },
  { kind: 'select', name: 'estrato', label: 'Estrato', options: STRATUM_OPTIONS },
  { kind: 'text', name: 'floor', label: 'Piso', placeholder: 'Ej: 3, PB' },
  { kind: 'text', name: 'floorsCount', label: 'Cantidad de pisos (si aplica)', inputMode: 'numeric' },
  { kind: 'text', name: 'antiquity', label: 'Antigüedad (años)', inputMode: 'numeric' },
  { kind: 'text', name: 'serviceBedrooms', label: 'Habitaciones de servicio', inputMode: 'numeric' },
  { kind: 'text', name: 'serviceBathrooms', label: 'Baño de servicio', inputMode: 'numeric' },
]

const PARKING: FichaField[] = [
  { kind: 'select', name: 'parkingUseType', label: 'Uso de parqueadero', options: PARKING_USE_OPTIONS },
  { kind: 'select', name: 'parkingType', label: 'Tipo de parqueadero', options: PARKING_TYPE_OPTIONS },
  { kind: 'select', name: 'parkingLocation', label: 'Ubicación de parqueadero', options: PARKING_LOCATION_OPTIONS },
  { kind: 'select', name: 'parkingCondition', label: 'Condición parqueadero', options: PARKING_CONDITION_OPTIONS },
  { kind: 'select', name: 'trashDeposit', label: 'Depósito de basura', options: YES_NO_OPTIONS },
  { kind: 'text', name: 'trashDepositCount', label: 'Número de depósitos de basura', inputMode: 'numeric' },
  { kind: 'select', name: 'trashDepositLocation', label: 'Ubicación del depósito', options: TRASH_LOCATION_OPTIONS },
]

export function PasoDetalles() {
  return (
    <div className="space-y-6">
      <FichaFields fields={BASICS} />
      <FichaFields fields={SIZE} />
      <FichaFields fields={PARKING} />
      <FichaFields fields={[{ kind: 'chips', name: 'amenities', label: 'Amenidades', options: AMENITY_OPTIONS }]} />
      <FichaFields fields={[{ kind: 'chips', name: 'propertyFeatures', label: 'Características del inmueble', options: FEATURE_OPTIONS }]} />
    </div>
  )
}
