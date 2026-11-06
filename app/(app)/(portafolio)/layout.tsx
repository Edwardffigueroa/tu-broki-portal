import type { Metadata } from 'next'
import { PortafolioHubShell } from '@/web/features/shell/portafolio-hub-shell'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/**
 * Shared chrome for /mis-inmuebles (list) and /servicios.
 * Detail (/mis-inmuebles/[id]) and create stay outside this group — no remount of hub chrome on tab switch.
 */
export default function PortafolioLayout({ children }: { children: React.ReactNode }) {
  return <PortafolioHubShell>{children}</PortafolioHubShell>
}
