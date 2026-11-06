'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { BrandButton } from '@/shared/components/ui/brand-button'

export function PublicarDialog({
  open,
  onOpenChange,
  onConfirm,
  loading,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  loading?: boolean
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publicar en TuBroki</DialogTitle>
          <DialogDescription>
            Tu inmueble queda visible en TuBroki. La verificación la hacemos nosotros; tú no
            puedes marcarla.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <BrandButton variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </BrandButton>
          <BrandButton onClick={onConfirm} loading={loading}>
            Sí, publicar
          </BrandButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
