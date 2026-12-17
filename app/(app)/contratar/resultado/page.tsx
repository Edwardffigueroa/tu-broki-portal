import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CheckoutResultPage } from '@/web/features/checkout/checkout-result-page'

export const metadata: Metadata = {
  title: 'Tu pago',
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <CheckoutResultPage />
    </Suspense>
  )
}
