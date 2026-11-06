import type { OwnerProperty } from '@/shared/types/portal'

export function statusLabel(status: OwnerProperty['status']): string {
  switch (status) {
    case 'pending':
      return 'Borrador'
    case 'active':
      return 'Publicado'
    case 'rented':
      return 'Arrendado'
    default:
      return status
  }
}

export function statusBadgeVariant(status: OwnerProperty['status']) {
  switch (status) {
    case 'pending':
      return 'secondary' as const
    case 'active':
      return 'default' as const
    case 'rented':
      return 'outline' as const
    default:
      return 'secondary' as const
  }
}
