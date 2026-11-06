import type { Metadata } from 'next'
import { ExpertPage } from '@/web/features/expert/expert-page'

export const metadata: Metadata = {
  title: 'TuBroki Expert',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <ExpertPage />
}
