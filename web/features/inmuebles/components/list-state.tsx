import { BrandButton } from '@/shared/components/ui/brand-button'
import { EmptyState } from '@/shared/components/empty-state'
import { Skeleton } from '@/shared/components/ui/skeleton'

export function QueryBlock({
  loading,
  error,
  empty,
  emptyTitle,
  emptyDescription,
  onRetry,
  children,
}: {
  loading: boolean
  error: boolean
  empty?: boolean
  emptyTitle: string
  emptyDescription: string
  onRetry?: () => void
  children: React.ReactNode
}) {
  if (loading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    )
  }
  if (error) {
    return (
      <div className="text-center">
        <p className="text-sm text-muted-foreground">No pudimos cargar esto.</p>
        {onRetry ? (
          <BrandButton className="mt-3" variant="outline" onClick={onRetry}>
            Reintentar
          </BrandButton>
        ) : null}
      </div>
    )
  }
  if (empty) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }
  return <>{children}</>
}

export function asArray(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) return data as Record<string, unknown>[]
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    for (const key of ['items', 'data', 'results', 'slots', 'cases', 'requests']) {
      if (Array.isArray(record[key])) return record[key] as Record<string, unknown>[]
    }
  }
  return []
}

export function text(value: unknown, fallback = '—') {
  if (value == null || value === '') return fallback
  return String(value)
}
