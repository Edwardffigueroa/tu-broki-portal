import Link from 'next/link'
import { cn } from '@/shared/lib/utils'
import type { OwnerProperty } from '@/shared/types/portal'
import { withInmueble } from './paths'
import { propertyShortLabel } from './present'

/** Filtro por inmueble: mismo en mobile y desktop; cuenta lo que hay en cada inmueble. */
export function PropertyFilterPills({
  properties,
  filterId,
  counts,
  basePath,
}: {
  properties: OwnerProperty[]
  filterId: string
  counts: ReadonlyMap<string, number>
  basePath: string
}) {
  if (properties.length === 0) return null
  const total = [...counts.values()].reduce((sum, n) => sum + n, 0)

  return (
    <div
      className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 py-0.5 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
      role="group"
      aria-label="Filtrar por inmueble"
    >
      <FilterPill
        href={basePath}
        active={filterId === 'all'}
        label="Todos los inmuebles"
        count={total}
      />
      {properties.map((p) => (
        <FilterPill
          key={p.id}
          href={withInmueble(basePath, p.id)}
          active={filterId === p.id}
          label={propertyShortLabel(p)}
          count={counts.get(p.id) ?? 0}
        />
      ))}
    </div>
  )
}

function FilterPill({
  href,
  active,
  label,
  count,
}: {
  href: string
  active: boolean
  label: string
  count: number
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-semibold motion-press transition-colors',
        active
          ? 'bg-primary text-white shadow-[0_4px_12px_rgba(53,37,205,0.25)]'
          : 'bg-white text-on-surface-variant shadow-sm hover:text-on-surface',
      )}
    >
      <span className="relative z-10">{label}</span>
      <span
        className={cn(
          'relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
          active ? 'bg-white/20 text-white' : 'bg-muted text-on-surface-variant',
        )}
      >
        {count}
      </span>
    </Link>
  )
}
