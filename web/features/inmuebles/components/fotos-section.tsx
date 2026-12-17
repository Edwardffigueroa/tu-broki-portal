'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronDown, ChevronUp, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Input } from '@/shared/components/ui/input'
import { Typography } from '@/shared/components/ui/typography'
import { Skeleton } from '@/shared/components/ui/skeleton'
import type { PropertyPhoto } from '@/shared/types/portal'
import {
  useDeletePhoto,
  usePropertyPhotos,
  useReorderPhotos,
  useUpdatePhotoTitle,
  useUploadPhoto,
} from '@/web/use-queries/hooks/use-properties'

const MAX = 4.9 * 1024 * 1024
const MAX_COUNT = 30

export function PhotoTitle({
  photo,
  saving,
  onSave,
}: {
  photo: PropertyPhoto
  saving: boolean
  onSave: (title: string) => Promise<void>
}) {
  const [title, setTitle] = useState(photo.title ?? '')

  return (
    <Input
      aria-label="Título de la foto"
      placeholder="Título de la foto"
      value={title}
      disabled={saving}
      maxLength={120}
      onChange={(event) => setTitle(event.target.value)}
      onBlur={() => {
        const next = title.trim()
        if (next === (photo.title ?? '')) return
        void onSave(next)
      }}
    />
  )
}

export function FotosSection({ propertyId }: { propertyId: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { data, isLoading, isError, refetch } = usePropertyPhotos(propertyId)
  const upload = useUploadPhoto(propertyId)
  const remove = useDeletePhoto(propertyId)
  const reorder = useReorderPhotos(propertyId)
  const retitle = useUpdatePhotoTitle(propertyId)

  const photos = [...(data ?? [])].sort((a, b) => a.order - b.order)

  const onPick = async (file: File) => {
    if (photos.length >= MAX_COUNT) {
      toast.error('Puedes subir hasta 30 fotos.')
      return
    }
    if (file.size > MAX) {
      toast.error('La imagen pesa más de 4,9 MB. Elige otra más liviana.')
      return
    }
    try {
      await upload.mutateAsync({ file })
      toast.success('Foto subida.')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos subir la foto')
    }
  }

  const move = async (index: number, dir: -1 | 1) => {
    const next = index + dir
    if (next < 0 || next >= photos.length) return
    const swapped = [...photos]
    const tmp = swapped[index]
    const other = swapped[next]
    if (!tmp || !other) return
    swapped[index] = other
    swapped[next] = tmp
    const order = swapped.map((p, i) => ({ id: p.id, order: i }))
    try {
      await reorder.mutateAsync(order)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos reordenar')
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-center">
        <Typography variant="muted">No pudimos cargar las fotos.</Typography>
        <BrandButton className="mt-3" onClick={() => refetch()}>
          Reintentar
        </BrandButton>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) void onPick(f)
          e.target.value = ''
        }}
      />
      <BrandButton onClick={() => inputRef.current?.click()} loading={upload.isPending}>
        <Upload className="size-4" />
        Subir foto
      </BrandButton>
      <Typography variant="caption">JPG, PNG o WebP. Máximo 30 fotos, 4,9 MB cada una.</Typography>

      {photos.length === 0 ? (
        <Typography variant="muted">Aún no hay fotos. Sube la primera cuando quieras.</Typography>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {photos.map((photo: PropertyPhoto, index) => (
            <li
              key={photo.id}
              className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
            >
              <div className="relative aspect-[4/3] bg-muted">
                <Image src={photo.url} alt={photo.title ?? 'Foto del inmueble'} fill className="object-cover" sizes="(max-width:640px) 100vw, 50vw" />
              </div>
              <div className="space-y-2 p-2">
                <PhotoTitle
                  photo={photo}
                  saving={retitle.isPending}
                  onSave={async (title) => {
                    try {
                      await retitle.mutateAsync({ photoId: photo.id, title })
                    } catch (e) {
                      toast.error(e instanceof Error ? e.message : 'No pudimos guardar el título')
                    }
                  }}
                />
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1">
                  <BrandButton
                    size="icon"
                    variant="ghost"
                    aria-label="Subir en el orden"
                    disabled={index === 0 || reorder.isPending}
                    onClick={() => move(index, -1)}
                  >
                    <ChevronUp className="size-4" />
                  </BrandButton>
                  <BrandButton
                    size="icon"
                    variant="ghost"
                    aria-label="Bajar en el orden"
                    disabled={index === photos.length - 1 || reorder.isPending}
                    onClick={() => move(index, 1)}
                  >
                    <ChevronDown className="size-4" />
                  </BrandButton>
                </div>
                <BrandButton
                  size="icon"
                  variant="ghost"
                  aria-label="Quitar foto"
                  loading={remove.isPending}
                  onClick={async () => {
                    try {
                      await remove.mutateAsync(photo.id)
                      toast.success('Foto quitada.')
                    } catch (e) {
                      toast.error(e instanceof Error ? e.message : 'No pudimos quitar la foto')
                    }
                  }}
                >
                  <Trash2 className="size-4 text-destructive" />
                </BrandButton>
              </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
