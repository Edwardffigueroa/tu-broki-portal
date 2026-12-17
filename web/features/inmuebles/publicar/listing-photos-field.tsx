'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { LISTING_PHOTO_MAX_BYTES, LISTING_PHOTOS_MAX } from '@/shared/lib/listing-catalog'

function PhotoPreview({ file }: { file: File }) {
  const url = useMemo(() => URL.createObjectURL(file), [file])
  useEffect(() => {
    return () => URL.revokeObjectURL(url)
  }, [url])
  return (
    // Local File blob — next/image cannot optimize object URLs.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className="h-24 w-full object-cover" />
  )
}

export function ListingPhotosField({
  files,
  error,
  onChange,
}: {
  files: File[]
  error?: string
  onChange: (next: File[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  const addFiles = (list: FileList | null) => {
    if (!list?.length) return
    const incoming = Array.from(list).filter((file) => file.size <= LISTING_PHOTO_MAX_BYTES)
    const merged = [...files]
    for (const file of incoming) {
      if (merged.length >= LISTING_PHOTOS_MAX) break
      merged.push(file)
    }
    onChange(merged)
  }

  const move = (index: number, dir: -1 | 1) => {
    const next = index + dir
    if (next < 0 || next >= files.length) return
    const swapped = [...files]
    const current = swapped[index]
    const other = swapped[next]
    if (!current || !other) return
    swapped[index] = other
    swapped[next] = current
    onChange(swapped)
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/*"
        multiple
        className="sr-only"
        onChange={(e) => {
          addFiles(e.target.files)
          e.currentTarget.value = ''
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          'motion-press flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/25 bg-muted/50 px-4 py-6 text-center transition hover:bg-muted',
          error && 'ring-2 ring-destructive/30'
        )}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
          <Icon name="add_a_photo" size={22} />
        </span>
        <span className="text-[13px] font-bold text-on-surface">
          {files.length ? `Fotos (${files.length}/${LISTING_PHOTOS_MAX})` : 'Toca para añadir fotos'}
        </span>
        <span className="text-[11px] text-on-surface-variant">
          JPG, PNG o del carrete. Hasta {LISTING_PHOTOS_MAX}. La primera es la portada.
        </span>
      </button>
      {error ? <p className="text-[12px] text-destructive">{error}</p> : null}

      {files.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2">
          {files.map((file, index) => {
            return (
              <li key={`${file.name}-${file.size}-${index}`} className="relative overflow-hidden rounded-xl bg-muted">
                <PhotoPreview file={file} />
                {index === 0 ? (
                  <span className="absolute left-1 top-1 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-bold text-white">
                    Portada
                  </span>
                ) : null}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/45 px-1 py-0.5">
                  <button
                    type="button"
                    aria-label="Mover a la izquierda"
                    className="text-white disabled:opacity-30"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <Icon name="chevron_left" size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Quitar foto"
                    className="text-white"
                    onClick={() => onChange(files.filter((_, i) => i !== index))}
                  >
                    <Icon name="close" size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Mover a la derecha"
                    className="text-white disabled:opacity-30"
                    disabled={index === files.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <Icon name="chevron_right" size={16} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
