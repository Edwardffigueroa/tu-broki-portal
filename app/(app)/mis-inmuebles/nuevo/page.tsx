import type { Metadata } from 'next'
import { Suspense } from 'react'
import { InmuebleCreatePage } from '@/web/features/inmuebles/inmueble-create-page'

export const metadata: Metadata = {
  title: 'Nuevo inmueble',
  robots: { index: false, follow: false },
}

export default function Page() {
  // useSearchParams (?volver=) needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <InmuebleCreatePage />
    </Suspense>
  )
}
