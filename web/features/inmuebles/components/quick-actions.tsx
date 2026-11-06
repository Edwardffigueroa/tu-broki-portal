'use client'

import {
  CalendarPlus,
  FilePlus,
  Pencil,
  ShieldPlus,
  UserPlus,
} from 'lucide-react'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { SectionCard } from '@/web/features/inmuebles/components/section-card'
import type { HubSection } from '@/web/features/inmuebles/lib/hub-sections'

const ACTIONS: Array<{
  id: HubSection
  label: string
  icon: typeof Pencil
}> = [
  { id: 'agendamientos', label: 'Agendar visita', icon: CalendarPlus },
  { id: 'seguros', label: 'Solicitud de seguro', icon: ShieldPlus },
  { id: 'interesados', label: 'Agregar interesado', icon: UserPlus },
  { id: 'datos', label: 'Editar inmueble', icon: Pencil },
  { id: 'personal', label: 'Agregar encargado', icon: FilePlus },
]

export function QuickActions({ onAction }: { onAction: (section: HubSection) => void }) {
  return (
    <SectionCard
      title="Acciones rápidas"
      description="Atajos para lo que más usas en este inmueble."
    >
      <div className="flex flex-wrap gap-2">
        {ACTIONS.map(({ id, label, icon: Icon }) => (
          <BrandButton key={id} type="button" variant="outline" size="sm" onClick={() => onAction(id)}>
            <Icon className="size-4" />
            {label}
          </BrandButton>
        ))}
      </div>
    </SectionCard>
  )
}
