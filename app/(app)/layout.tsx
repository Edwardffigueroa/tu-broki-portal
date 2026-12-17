import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PortalShell } from '@/web/features/shell/portal-shell'
import { ProfileGate } from '@/web/features/shell/profile-gate'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/** Authenticated shell — never statically cache user-specific UI. */
export const dynamic = 'force-dynamic'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <PortalShell>
        <ProfileGate>{children}</ProfileGate>
      </PortalShell>
    </Suspense>
  )
}
