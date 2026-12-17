import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { CATALOG_SECTIONS, sectionHref, type CatalogSectionSlug } from './catalog-sections'

/** Entrada a cada producto desde la pantalla de servicios contratados (clave en mobile, donde no hay sidebar). */
export function SectionTiles({
  propertyId,
  counts,
}: {
  propertyId: string
  counts: Partial<Record<CatalogSectionSlug, number>>
}) {
  return (
    <div className="flex flex-col gap-3 pt-2">
      <div className="px-1">
        <h3 className="text-[17px] font-extrabold text-on-surface">Explora por tipo de servicio</h3>
        <p className="text-[12px] text-on-surface-variant">
          Qué incluye cada uno, cuánto cuesta y lo que ya tienes contratado.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {CATALOG_SECTIONS.map((section) => {
          const count = counts[section.slug] ?? 0
          return (
            <Link
              key={section.slug}
              href={sectionHref(section.slug, propertyId)}
              className="motion-press flex items-center gap-3 rounded-2xl bg-white p-4 shadow-[0_10px_30px_-5px_rgba(79,70,229,0.06)] transition-shadow hover:shadow-[0_12px_32px_rgba(79,70,229,0.12)]"
            >
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm',
                  section.iconTone,
                )}
              >
                <Icon name={section.icon} size={26} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold text-on-surface">{section.title}</p>
                <p className="truncate text-[12px] text-on-surface-variant">
                  {count > 0 ? `${count} contratado${count === 1 ? '' : 's'}` : 'Ver qué incluye'}
                </p>
              </div>
              <Icon name="chevron_right" className="text-primary" size={20} />
            </Link>
          )
        })}
      </div>
    </div>
  )
}
