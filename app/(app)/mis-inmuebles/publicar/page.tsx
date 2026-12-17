import type { Metadata } from 'next'
import { PublicarGratisPage } from '@/web/features/inmuebles/publicar/publicar-gratis-page'

export const metadata: Metadata = {
  title: 'Publicar gratis en tubroki.com',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <PublicarGratisPage />
}
