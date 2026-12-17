'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { FINANZAS_SUBNAV } from '@/web/features/finanzas/finanzas-nav'

/** Horizontal section switcher — mobile/tablet only (desktop uses sidebar). */
export function FinanzasMobileNav() {
  const pathname = usePathname()

  return (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:hidden">
      {FINANZAS_SUBNAV.map((item) => {
        const active = pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold motion-press transition-colors',
              active
                ? 'bg-primary text-white shadow-[0_4px_12px_rgba(53,37,205,0.25)]'
                : 'bg-white text-on-surface-variant shadow-sm hover:text-on-surface'
            )}
          >
            <Icon name={item.icon} size={16} filled={active} />
            {item.shortLabel}
          </Link>
        )
      })}
    </div>
  )
}
