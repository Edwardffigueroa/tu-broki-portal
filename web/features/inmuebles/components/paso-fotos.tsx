'use client'

import { useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Icon } from '@/shared/components/ui/icon'
import { FotosSection } from '@/web/features/inmuebles/components/fotos-section'
import { FichaDocs } from '@/web/features/inmuebles/components/ficha-docs'
import { FichaFields } from '@/web/features/inmuebles/components/ficha-fields'
import { PhotoGuideDialog } from '@/web/features/inmuebles/photo-guide/photo-guide-dialog'
import type { FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'

const GUIDE_BENEFITS = ['Se ve más amplio y luminoso', 'Genera más clics', 'Consigue más visitas']

export function PasoFotos({ propertyId }: { propertyId: string | null }) {
  const { control } = useFormContext<FichaValues>()
  const propertyType = useWatch({ control, name: 'propertyType' })
  const [guideOpen, setGuideOpen] = useState(false)
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-sm font-bold text-foreground">Fotos que venden, no fotos artísticas</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {GUIDE_BENEFITS.map((item) => (
              <li key={item} className="flex items-center gap-1">
                <Icon name="check" size={14} className="text-primary" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Fotos horizontales y con buena luz. Orden sugerido: fachada, sala, cocina, habitaciones, baños y zonas comunes.
          </p>
        </div>
        <BrandButton type="button" variant="outline" className="shrink-0" onClick={() => setGuideOpen(true)}>
          <Icon name="photo_camera" size={18} />
          Ver guía de fotos
        </BrandButton>
      </div>
      <PhotoGuideDialog
        open={guideOpen}
        onOpenChange={setGuideOpen}
        propertyType={propertyType}
        onDone={() =>
          window.setTimeout(
            () => document.getElementById('ficha-photos')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
            150
          )
        }
      />
      {propertyId ? (
        <div id="ficha-photos" className="scroll-mt-24">
          <FotosSection propertyId={propertyId} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Guarda la ubicación para subir fotos y documentos.</p>
      )}
      <FichaFields
        fields={[
          {
            kind: 'text',
            name: 'videoLink',
            label: 'Video',
            placeholder: 'https://youtu.be/…',
            format: 'url',
            maxLength: 500,
            hint: 'Opcional. Enlace de YouTube, Instagram, Drive u otro.',
          },
          {
            kind: 'text',
            name: 'tour360',
            label: 'Recorrido 360',
            placeholder: 'https://',
            format: 'url',
            maxLength: 500,
            hint: 'Opcional.',
          },
        ]}
      />
      <div className="space-y-3 rounded-2xl border border-border p-3">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">Certificado de tradición (CTL)</h3>
          <p className="text-xs text-muted-foreground">
            Sube el PDF del Certificado de tradición y escribe el código CTL para completar este bloque.
          </p>
        </div>
        <FichaFields
          fields={[
            {
              kind: 'text',
              name: 'officialId',
              label: 'Matrícula inmobiliaria',
              placeholder: 'Ej: 370-123456',
              format: 'officialId',
              maxLength: 20,
              hint: 'Está arriba a la derecha del certificado de tradición.',
            },
          ]}
        />
        {propertyId ? <FichaDocs propertyId={propertyId} /> : null}
      </div>
    </div>
  )
}
