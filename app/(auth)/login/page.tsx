import type { Metadata } from 'next'
import { LoginPage } from '@/web/features/auth/login-page'

export const metadata: Metadata = {
  title: 'Ingresar',
  description: 'Entra al portal del propietario TuBroki con tu correo.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <LoginPage />
}
