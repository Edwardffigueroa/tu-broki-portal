import type { Metadata } from 'next'
import { CuentaPage } from '@/web/features/cuenta/cuenta-page'

export const metadata: Metadata = {
  title: 'Cuenta',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <CuentaPage />
}
