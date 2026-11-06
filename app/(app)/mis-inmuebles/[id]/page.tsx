import type { Metadata } from 'next'
import { Suspense } from 'react'
import { InmuebleHubPage } from '@/web/features/inmuebles/inmueble-hub-page'
import { Skeleton } from '@/shared/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'Detalle del inmueble',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ id: string }> }

export default async function Page({ params }: Props) {
  const { id } = await params
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-28 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      }
    >
      <InmuebleHubPage id={id} />
    </Suspense>
  )
}
