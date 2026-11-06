import type { Metadata } from 'next'
import { InmueblesListPage } from '@/web/features/inmuebles/inmuebles-list-page'

export const metadata: Metadata = {
  title: 'Inmuebles',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <InmueblesListPage />
}
