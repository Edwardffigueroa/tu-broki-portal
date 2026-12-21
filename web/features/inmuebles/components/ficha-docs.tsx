'use client'

import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { useDocuments, useUploadDocument } from '@/web/use-queries/hooks/use-properties'
import { FICHA_DOCUMENTS } from '@/web/features/inmuebles/ficha/ficha-options'

type DocRow = { id?: string; name?: string; url?: string }

function asDocs(raw: unknown): DocRow[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((item): item is DocRow => typeof item === 'object' && item !== null)
}

function matchesDocument(savedName: string | undefined, expectedName: string): boolean {
  if (!savedName) return false
  if (expectedName === 'Certificado de tradición') {
    return /certificado de tradici[oó]n/i.test(savedName)
  }
  return savedName.trim().toLowerCase() === expectedName.trim().toLowerCase()
}

export function FichaDocs({
  propertyId,
  only,
  title = 'Documentos',
}: {
  propertyId: string
  /** Show just these documents (by name). */
  only?: string[]
  title?: string
}) {
  const docs = useDocuments(propertyId)
  const upload = useUploadDocument(propertyId)
  const inputRef = useRef<HTMLInputElement>(null)
  const pendingNameRef = useRef('')
  const [pendingName, setPendingName] = useState('')
  const rows = asDocs(docs.data)

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        onChange={(event) => {
          const file = event.target.files?.[0]
          const name = pendingNameRef.current
          event.target.value = ''
          if (!file || !name) return
          void upload.mutateAsync({ file, name }).then(
            () => {
              pendingNameRef.current = ''
              setPendingName('')
              toast.success('Documento guardado.')
            },
            (error: unknown) => {
              pendingNameRef.current = ''
              setPendingName('')
              toast.error(error instanceof Error ? error.message : 'No pudimos subir el documento')
            }
          )
        }}
      />
      <ul className="space-y-2">
        {FICHA_DOCUMENTS.filter((doc) => !only || only.includes(doc.name)).map((doc) => {
          const saved = rows.filter((row) => matchesDocument(row.name, doc.name))
          const latest = saved[saved.length - 1]
          return (
            <li key={doc.name} className="flex items-center justify-between gap-3 rounded-2xl border border-border px-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{doc.name}</p>
                <p className="text-xs text-muted-foreground">{saved.length > 0 ? 'Listo' : doc.hint}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {latest?.url ? (
                  <a
                    href={latest.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Ver
                  </a>
                ) : null}
                <BrandButton
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={upload.isPending && pendingName === doc.name}
                  onClick={() => {
                    pendingNameRef.current = doc.name
                    setPendingName(doc.name)
                    inputRef.current?.click()
                  }}
                >
                  Subir
                </BrandButton>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
