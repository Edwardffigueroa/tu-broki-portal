import type { Metadata } from 'next'
import { Suspense } from 'react'
import { LoginPage } from '@/web/features/auth/login-page'

export const metadata: Metadata = {
  title: 'Ingresar',
  description: 'Entra al portal del propietario TuBroki con tu correo.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  )
}
