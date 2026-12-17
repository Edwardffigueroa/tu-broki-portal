'use client'

import { FotosSection } from '@/web/features/inmuebles/components/fotos-section'
import { FichaDocs } from '@/web/features/inmuebles/components/ficha-docs'
import { FichaFields } from '@/web/features/inmuebles/components/ficha-fields'

export function PasoFotos({ propertyId }: { propertyId: string | null }) {
  return (
    <div className="space-y-6">
      {propertyId ? (
        <FotosSection propertyId={propertyId} />
      ) : (
        <p className="text-sm text-muted-foreground">Guarda la ubicación para subir fotos y documentos.</p>
      )}
      <FichaFields
        fields={[
          { kind: 'text', name: 'videoLink', label: 'Video', placeholder: 'https://', inputMode: 'url' },
          { kind: 'text', name: 'tour360', label: 'Recorrido 360', placeholder: 'https://', inputMode: 'url' },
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
              label: 'Matrícula inmobiliaria / código CTL',
              placeholder: 'Ej: 370-123456',
            },
          ]}
        />
        {propertyId ? <FichaDocs propertyId={propertyId} /> : null}
      </div>
    </div>
  )
}
