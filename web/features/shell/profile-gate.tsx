'use client'

import { useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { safeNextPath } from '@/shared/lib/safe-next-path'
import { useMe } from '@/web/use-queries/hooks/use-me'
import { isProfileComplete } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/components/ui/skeleton'

export function ProfileGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { data, isLoading, isError, refetch } = useMe()
  /** Expert paints its own magical chrome — no gray skeleton flash. */
  const skipSkeleton = pathname.startsWith('/expert')

  useEffect(() => {
    if (isLoading || isError || !data) return
    if (pathname.startsWith('/cuenta')) return
    if (!isProfileComplete(data)) {
      const here = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
      const next = safeNextPath(here)
      router.replace(next ? `/cuenta?next=${encodeURIComponent(next)}` : '/cuenta')
    }
  }, [data, isLoading, isError, pathname, router, searchParams])

  if (isLoading) {
    if (skipSkeleton) return children
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  if (data && !pathname.startsWith('/cuenta') && !isProfileComplete(data)) {
    if (skipSkeleton) return children
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-muted-foreground">No pudimos cargar tu perfil.</p>
        <button
          type="button"
          className="mt-3 text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
          onClick={() => refetch()}
        >
          Reintentar
        </button>
      </div>
    )
  }

  return children
}
