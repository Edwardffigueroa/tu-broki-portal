'use client'

import { PasoDetalles } from '@/web/features/inmuebles/components/paso-detalles'
import { PasoFinancieros } from '@/web/features/inmuebles/components/paso-financieros'
import { PasoFotos } from '@/web/features/inmuebles/components/paso-fotos'
import { PasoPropietario } from '@/web/features/inmuebles/components/paso-propietario'
import { PasoTipo } from '@/web/features/inmuebles/components/paso-tipo'
import { PasoUbicacion } from '@/web/features/inmuebles/components/paso-ubicacion'
import type { PortalUser } from '@/shared/types/portal'
import type { FichaStepId } from '@/web/features/inmuebles/ficha/ficha-steps'

export function FichaStepBody({
  step,
  propertyId,
  me,
}: {
  step: FichaStepId
  propertyId: string | null
  me?: PortalUser
}) {
  if (step === 'tipo') return <PasoTipo />
  if (step === 'ubicacion') return <PasoUbicacion />
  if (step === 'detalles') return <PasoDetalles />
  if (step === 'fotos') return <PasoFotos propertyId={propertyId} />
  if (step === 'financieros') return <PasoFinancieros />
  return <PasoPropietario me={me} propertyId={propertyId} />
}
