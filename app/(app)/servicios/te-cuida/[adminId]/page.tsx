import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { TeCuidaDetallePage } from '@/web/features/te-cuida/te-cuida-detalle-page'

export const metadata: Metadata = {
  title: 'Tu administración',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ adminId: string }> }

export default async function Page({ params }: Props) {
  const { adminId } = await params
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4" aria-busy="true">
          <Skeleton className="h-52 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      }
    >
      <TeCuidaDetallePage adminId={adminId} />
    </Suspense>
  )
}
