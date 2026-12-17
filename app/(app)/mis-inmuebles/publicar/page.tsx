import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = {
  title: 'Publicar gratis en tubroki.com',
  robots: { index: false, follow: false },
}

export default function Page() {
  redirect('/mis-inmuebles/nuevo')
}
