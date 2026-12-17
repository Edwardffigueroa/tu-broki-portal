import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { ServiciosPage } from '@/web/features/servicios/servicios-page'

export const metadata: Metadata = {
  title: 'Servicios',
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4" aria-busy="true">
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      }
    >
      <ServiciosPage />
    </Suspense>
  )
}
