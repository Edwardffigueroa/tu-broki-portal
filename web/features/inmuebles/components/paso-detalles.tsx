'use client'

import { useFormContext, useWatch } from 'react-hook-form'
import { FichaFields, FichaGroup, type FichaField } from '@/web/features/inmuebles/components/ficha-fields'
import {
  ACCESS_OPTIONS,
  AMENITY_OPTIONS,
  CONDITION_OPTIONS,
  FEATURE_OPTIONS,
  FLOOR_OPTIONS,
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
import { BEDROOM_REQUIRED_TYPES, FICHA_LIMITS as L, fichaVisibility } from '@/web/features/inmuebles/ficha/ficha-input'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

export function PasoDetalles() {
  const { control } = useFormContext<FichaValues>()
  const [propertyType, parkingSpaces, trashDeposit] = useWatch({
    control,
    name: ['propertyType', 'parkingSpaces', 'trashDeposit'],
  })
  const show = fichaVisibility({ propertyType, parkingSpaces, trashDeposit, publicServicesIncluded: false })
  const type = propertyType || 'apartamento'

  const basics: FichaField[] = [
    { kind: 'select', name: 'propertyRegime', label: 'Régimen del inmueble', options: REGIME_OPTIONS, required: true },
    { kind: 'select', name: 'accessType', label: 'Tipo de acceso', options: ACCESS_OPTIONS, required: true },
    { kind: 'choice', name: 'propertyUse', label: 'Uso del inmueble', options: USE_OPTIONS, required: true, clearable: false },
    {
      kind: 'choice',
      name: 'propertyCondition',
      label: 'Estado del inmueble',
      options: CONDITION_OPTIONS,
      required: true,
      clearable: false,
    },
    { kind: 'choice', name: 'estrato', label: 'Estrato', options: STRATUM_OPTIONS, hint: 'Lo ves en el recibo de servicios públicos.' },
  ]

  const size: FichaField[] = [
    { kind: 'decimal', name: 'area', label: 'Área construida', placeholder: 'Ej: 65', suffix: 'm²', required: true },
    {
      kind: 'decimal',
      name: 'privateAreaM2',
      label: 'Área privada',
      placeholder: 'Ej: 60',
      suffix: 'm²',
      hint: 'Opcional. No puede ser mayor que el área construida.',
    },
    ...(show.lotArea
      ? ([{ kind: 'decimal', name: 'lotAreaM2', label: 'Área del lote', placeholder: 'Ej: 120', suffix: 'm²' }] as FichaField[])
      : []),
    ...(show.bedrooms
      ? ([
          {
            kind: 'count',
            name: 'bedrooms',
            label: 'Habitaciones',
            min: BEDROOM_REQUIRED_TYPES.has(type) ? 1 : 0,
            max: L.roomsMax,
            required: BEDROOM_REQUIRED_TYPES.has(type),
          },
        ] as FichaField[])
      : []),
    ...(show.bathrooms
      ? ([{ kind: 'count', name: 'bathrooms', label: 'Baños completos', min: 1, max: L.roomsMax, required: true }] as FichaField[])
      : []),
    { kind: 'count', name: 'halfBathrooms', label: 'Baños medios', min: 0, max: L.roomsMax, hint: 'Sin ducha. Opcional.' },
    { kind: 'count', name: 'parkingSpaces', label: 'Parqueaderos', min: 0, max: L.roomsMax },
    ...(show.floor
      ? ([{ kind: 'select', name: 'floor', label: 'Piso', options: FLOOR_OPTIONS, placeholder: 'Elige el piso' }] as FichaField[])
      : []),
    ...(show.floorsCount
      ? ([{ kind: 'count', name: 'floorsCount', label: 'Niveles', min: 1, max: L.floorsMax, hint: 'Cuántos pisos tiene.' }] as FichaField[])
      : []),
    { kind: 'count', name: 'antiquity', label: 'Antigüedad', min: 0, max: L.antiquityMax, suffix: 'años' },
    ...(show.serviceRooms
      ? ([
          { kind: 'count', name: 'serviceBedrooms', label: 'Habitaciones de servicio', min: 0, max: L.serviceRoomsMax },
          { kind: 'count', name: 'serviceBathrooms', label: 'Baños de servicio', min: 0, max: L.serviceRoomsMax },
        ] as FichaField[])
      : []),
  ]

  const parking: FichaField[] = [
    { kind: 'choice', name: 'parkingType', label: 'Tipo de parqueadero', options: PARKING_TYPE_OPTIONS },
    { kind: 'choice', name: 'parkingUseType', label: 'Uso de parqueadero', options: PARKING_USE_OPTIONS },
    { kind: 'select', name: 'parkingLocation', label: 'Ubicación', options: PARKING_LOCATION_OPTIONS },
    { kind: 'choice', name: 'parkingCondition', label: 'Condición', options: PARKING_CONDITION_OPTIONS },
  ]

  const trash: FichaField[] = [
    { kind: 'choice', name: 'trashDeposit', label: '¿Tiene depósito de basura?', options: YES_NO_OPTIONS },
    ...(show.trashDetails
      ? ([
          { kind: 'count', name: 'trashDepositCount', label: 'Número de depósitos', min: 1, max: L.roomsMax, required: true },
          { kind: 'select', name: 'trashDepositLocation', label: 'Ubicación del depósito', options: TRASH_LOCATION_OPTIONS },
        ] as FichaField[])
      : []),
  ]

  return (
    <div className="space-y-6">
      <FichaGroup title="Lo básico">
        <FichaFields fields={basics} columns={2} />
      </FichaGroup>
      <FichaGroup title="Áreas y espacios" hint="Usa los botones + y − o escribe el número.">
        <FichaFields fields={size} columns={2} />
      </FichaGroup>
      {show.parkingDetails ? (
        <FichaGroup title="Parqueadero">
          <FichaFields fields={parking} columns={2} />
        </FichaGroup>
      ) : null}
      <FichaGroup title="Depósito de basura">
        <FichaFields fields={trash} columns={2} />
      </FichaGroup>
      <FichaGroup title="Lo que lo hace atractivo" hint="Marca todo lo que aplique.">
        <FichaFields
          fields={[
            { kind: 'chips', name: 'amenities', label: 'Zonas comunes', options: AMENITY_OPTIONS },
            { kind: 'chips', name: 'propertyFeatures', label: 'Características del inmueble', options: FEATURE_OPTIONS },
            {
              kind: 'area',
              name: 'description',
              label: 'Descripción',
              placeholder: 'Ej: Apartamento iluminado, cerca al MIO, con vista a la montaña…',
              maxLength: L.descriptionMax,
              hint: 'Opcional. Distribución, acabados y qué hay cerca. No incluyas teléfonos ni correos.',
            },
          ]}
        />
      </FichaGroup>
    </div>
  )
}
