import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { CheckoutPage } from '@/web/features/checkout/checkout-page'

/** Offers that can be bought by the owner from the portal (portal-contratacion-autogestionada). */
const SELF_SERVICE_OFFERS = ['gestion-completa'] as const

type Props = { params: Promise<{ offerId: string }> }

export const metadata: Metadata = {
  title: 'Contratar',
  robots: { index: false, follow: false },
}

export default async function Page({ params }: Props) {
  const { offerId } = await params
  if (!(SELF_SERVICE_OFFERS as readonly string[]).includes(offerId)) notFound()
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4" aria-busy="true">
          <Skeleton className="h-28 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      }
    >
      <CheckoutPage offerId={offerId} />
    </Suspense>
  )
}
